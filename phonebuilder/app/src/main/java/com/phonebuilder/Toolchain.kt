package com.phonebuilder

import android.app.ActivityManager
import android.content.Context
import java.io.File
import java.util.zip.ZipInputStream

/** Unpacks the bundled JDK + aapt2, and starts programs from it. */
object Toolchain {
    private val ctx get() = App.instance
    private val marker get() = File(Dirs.toolchain, ".version")

    private fun bundledVersion() =
        ctx.assets.open("toolchain.version").bufferedReader().use { it.readText().trim() }

    fun ready() = marker.exists() && marker.readText() == bundledVersion()

    @Synchronized
    fun install(progress: (Int) -> Unit = {}) {
        if (ready()) return
        Dirs.toolchain.deleteRecursively()
        Dirs.toolchain.mkdirs()
        val total = ctx.assets.openFd("toolchain.zip").use { it.length }
        var read = 0L
        val counted = object : java.io.FilterInputStream(ctx.assets.open("toolchain.zip")) {
            override fun read(b: ByteArray, off: Int, len: Int): Int =
                super.read(b, off, len).also { if (it > 0) { read += it; progress((read * 100 / total).toInt()) } }
        }
        ZipInputStream(counted.buffered()).use { unzip(it, Dirs.toolchain) }
        // Libraries such as sqlite-jdbc (used by Room) detect Android with "uname -o",
        // which older Android versions don't support.
        File(Dirs.toolchain, "bin/uname").writeText("#!/system/bin/sh\n" +
            "if [ \"\$1\" = \"-o\" ]; then echo Android; else exec /system/bin/uname \"\$@\"; fi\n")
        Dirs.toolchain.walk().filter { it.isFile && (it.parentFile?.name == "bin" || it.name == "jspawnhelper") }
            .forEach { it.setExecutable(true, true) }
        listOf(Dirs.sdk, Dirs.gradleHome, Dirs.tmp, Dirs.projects, Dirs.out).forEach { it.mkdirs() }
        // Rebuild the JVM's class cache for this location: every start gets faster.
        runCatching { run(listOf(java(), "-Xshare:dump")) }
        marker.writeText(bundledVersion())
    }

    fun java() = File(Dirs.jdk, "bin/java").path

    fun process(cmd: List<String>, dir: File = Dirs.root, extra: Map<String, String> = emptyMap()): ProcessBuilder {
        Dirs.tmp.mkdirs()
        val pb = ProcessBuilder(cmd).directory(dir).redirectErrorStream(true)
        pb.environment().apply {
            put("JAVA_HOME", Dirs.jdk.path)
            put("LD_LIBRARY_PATH", File(Dirs.toolchain, "lib").path)
            put("PATH", "${Dirs.toolchain.path}/bin:${Dirs.jdk.path}/bin:/system/bin")
            put("HOME", Dirs.home.path)
            put("TMPDIR", Dirs.tmp.path)
            put("ANDROID_HOME", Dirs.sdk.path)
            put("ANDROID_SDK_ROOT", Dirs.sdk.path)
            put("ANDROID_USER_HOME", File(Dirs.home, ".android").path)
            put("GRADLE_USER_HOME", Dirs.gradleHome.path)
            putAll(extra)
        }
        return pb
    }

    /** Runs a short command and returns exit code + output. */
    fun run(cmd: List<String>, extra: Map<String, String> = emptyMap()): Pair<Int, String> {
        val p = process(cmd, extra = extra).start()
        p.outputStream.close()
        val text = p.inputStream.bufferedReader().readText()
        return p.waitFor() to text
    }

    /** Settings that apply to every project. User-home properties win over the project's own. */
    fun writeGradleSettings() {
        val mem = ActivityManager.MemoryInfo()
        (ctx.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager).getMemoryInfo(mem)
        val ram = mem.totalMem / 1048576
        val heap = (ram * 35 / 100).coerceIn(1024, 3072)
        // Phones sold as 6 GB or more report a bit less. They get the faster settings:
        // more work at once, and Gradle stays ready for the next build for a while.
        val roomy = ram > 5000
        val cores = Runtime.getRuntime().availableProcessors()
        val workers = if (roomy) (cores / 2).coerceIn(2, 4) else 2
        val gc = if (roomy) "-XX:+UseParallelGC -XX:ParallelGCThreads=$workers" else "-XX:+UseSerialGC"
        Dirs.gradleHome.mkdirs()
        File(Dirs.gradleHome, "gradle.properties").writeText(
            """
            org.gradle.jvmargs=-Xmx${heap}m -XX:MaxMetaspaceSize=768m $gc -Djava.io.tmpdir=${Dirs.tmp.path} -Duser.home=${Dirs.home.path} -Dfile.encoding=UTF-8
            org.gradle.java.home=${Dirs.jdk.path}
            org.gradle.vfs.watch=false
            org.gradle.parallel=$roomy
            org.gradle.workers.max=$workers
            org.gradle.daemon=$roomy
            org.gradle.daemon.idletimeout=600000
            kotlin.compiler.execution.strategy=in-process
            android.aapt2FromMavenOverride=${Dirs.aapt2.path}
            """.trimIndent() + "\n"
        )
    }

    // Android SDK licence: Gradle downloads the SDK parts a project needs by
    // itself, but only once the user has accepted Google's terms.
    private val licence get() = File(Dirs.sdk, "licenses/android-sdk-license")
    fun licenceAccepted() = licence.exists()
    fun acceptLicence() {
        licence.parentFile!!.mkdirs()
        licence.writeText("\n24333f8a63b6825ea9c5514f83c2829b004d1fee\n")
    }
}

/** Extracts a zip, refusing entries that try to escape the target folder. */
fun unzip(zip: ZipInputStream, target: File) {
    val base = target.canonicalPath + File.separator
    while (true) {
        val e = zip.nextEntry ?: break
        val f = File(target, e.name.replace('\\', '/'))
        if (!(f.canonicalPath + File.separator).startsWith(base)) throw java.io.IOException("Unsafe path in zip: ${e.name}")
        if (e.isDirectory || e.name.endsWith("\\")) f.mkdirs()
        else {
            f.parentFile!!.mkdirs()
            f.outputStream().use { zip.copyTo(it) }
        }
    }
}
