package com.phonebuilder

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import java.io.File
import java.io.IOException
import java.util.concurrent.CopyOnWriteArrayList
import kotlin.concurrent.thread

/** State of the current (or last) build. Listeners are called on the main thread. */
object Build {
    enum class State { IDLE, RUNNING, OK, FAILED, STOPPED }

    @Volatile var state = State.IDLE; private set
    @Volatile var project: File? = null; private set
    @Volatile var started = 0L; private set
    @Volatile var ended = 0L; private set
    @Volatile var apks: List<File> = emptyList(); private set
    @Volatile var hint: String? = null; private set
    @Volatile var progress: Progress? = null; private set
    private val log = ArrayList<String>()
    private val main = Handler(Looper.getMainLooper())
    val listeners = CopyOnWriteArrayList<() -> Unit>()
    @Volatile private var pending = false
    @Volatile private var stopping = false

    fun lines(): List<String> = synchronized(log) { ArrayList(log) }

    private fun changed() {
        if (pending) return
        pending = true
        main.postDelayed({ pending = false; listeners.forEach { it() } }, 250)
    }

    private fun add(line: String, file: java.io.Writer) {
        file.write(line + "\n"); file.flush()
        synchronized(log) { log.add(line); if (log.size > 5000) log.subList(0, 1000).clear() }
        changed()
    }

    /** Claims the builder; false when a build is already going. */
    @Synchronized
    fun begin(p: File): Boolean {
        if (state == State.RUNNING) return false
        state = State.RUNNING
        project = p; started = System.currentTimeMillis(); ended = 0
        apks = emptyList(); hint = null; stopping = false
        progress = Progress(p.name)
        synchronized(log) { log.clear() }
        changed()
        return true
    }

    fun stop() {
        if (state != State.RUNNING) return
        stopping = true
        killTools()
    }

    /** Gradle runs in a second process, so end everything started from our JDK. */
    fun killTools() {
        val me = android.os.Process.myPid()
        File("/proc").listFiles { f -> f.name.all(Char::isDigit) }?.forEach { d ->
            val cmd = runCatching { File(d, "cmdline").readText() }.getOrDefault("")
            if (d.name.toInt() != me && cmd.substringBefore('\u0000').contains("/toolchain/"))
                android.os.Process.killProcess(d.name.toInt())
        }
    }

    fun run(p: File, release: Boolean) {
        Dirs.buildLog.bufferedWriter().use { w ->
            val result = try {
                compile(p, release) { add(it, w) }
            } catch (e: Exception) {
                add("ERROR: ${e.message ?: e}", w); State.FAILED
            }
            if (result == State.FAILED && !stopping) hint = explain(lines())
            ended = System.currentTimeMillis()
            state = if (stopping) State.STOPPED else result
            add(when (state) { State.OK -> "Done."; State.STOPPED -> "Stopped."; else -> "The build failed." }, w)
        }
    }

    private fun compile(p: File, release: Boolean, say: (String) -> Unit): State {
        // The marker is still there if Android ended the app in the middle of a build.
        val marker = File(Dirs.root, "building")
        if (marker.exists()) killTools()
        marker.writeText("")
        try { return gradle(p, release, say) } finally { marker.delete() }
    }

    private fun gradle(p: File, release: Boolean, say: (String) -> Unit): State {
        val root = Projects.gradleRoot(p) ?: throw IOException(
            "No settings.gradle or settings.gradle.kts found, so this is not an Android Gradle project.")
        prepare(root, say)
        Toolchain.writeGradleSettings()

        val task = if (release) "assembleRelease" else "assembleDebug"
        val env = HashMap<String, String>()
        Signing.get()?.let {
            say("Signing with your keystore (${it.name}, key ${it.alias}).")
            // Passed as environment, not arguments, to keep passwords out of the command line.
            val k = "ORG_GRADLE_PROJECT_android.injected.signing."
            env[k + "store.file"] = Dirs.keystore.path
            env[k + "store.password"] = it.storePass
            env[k + "key.alias"] = it.alias
            env[k + "key.password"] = it.keyPass
        } ?: say("No keystore set: using the project's own signing settings.")

        val script = File(Dirs.root, "progress.gradle")
        App.instance.assets.open("progress.gradle").use { i -> script.outputStream().use { i.copyTo(it) } }

        // Only report APKs written by this build.
        val since = System.currentTimeMillis() - 2000
        outputs(root).forEach { it.delete() }
        say("Running $task. The first build downloads Gradle, the Android SDK and libraries.")
        val proc = Toolchain.process(listOf(
            Toolchain.java(), "-Xmx64m", "-XX:TieredStopAtLevel=1", "-Djava.io.tmpdir=${Dirs.tmp.path}", "-Duser.home=${Dirs.home.path}",
            "-cp", File(root, "gradle/wrapper/gradle-wrapper.jar").path,
            "org.gradle.wrapper.GradleWrapperMain", "--console=plain", "-I", script.path, task), root, env).start()
        proc.outputStream.close()
        val prog = progress!!
        try {
            // Read characters, not lines: the Gradle download shows its percentage within one line.
            val r = proc.inputStream.bufferedReader()
            val line = StringBuilder()
            while (true) {
                val c = r.read()
                if (c < 0) break
                if (c != 10) { line.append(c.toChar()); if (c == '%'.code) { prog.partial(line.toString()); changed() }; continue }
                val s = line.toString(); line.setLength(0)
                if (prog.line(s)) changed() else if (s.isNotBlank()) say(s)
            }
        } catch (e: IOException) { if (!stopping) throw e }
        val code = proc.waitFor()
        if (stopping) return State.STOPPED
        if (code != 0) return State.FAILED

        val built = outputs(root).filter { it.lastModified() >= since }
        prog.save()
        if (built.isEmpty()) throw IOException("Gradle finished, but the project did not produce an APK.")
        val dir = File(Dirs.out, p.name).apply { deleteRecursively(); mkdirs() }
        apks = built.map { it.copyTo(File(dir, "${p.name}-${it.name}".replace(' ', '_')), overwrite = true) }
        return State.OK
    }

    private fun outputs(root: File) = root.walkTopDown().onEnter { it.name != ".gradle" && it.name != "src" }
        .filter { it.extension == "apk" && it.path.contains("/build/outputs/apk/") }.toList()

    private fun prepare(root: File, say: (String) -> Unit) {
        // A local.properties from a PC points to an SDK folder that is not here.
        val local = File(root, "local.properties")
        if (local.exists() && local.readLines().any { it.trim().startsWith("sdk.dir") }) {
            local.writeText(local.readLines().filterNot { it.trim().startsWith("sdk.dir") }.joinToString("\n") + "\n")
            say("Removed the PC's SDK path from local.properties.")
        }
        val dir = File(root, "gradle/wrapper").apply { mkdirs() }
        val jar = File(dir, "gradle-wrapper.jar")
        if (!jar.exists()) {
            App.instance.assets.open("gradle-wrapper.jar").use { i -> jar.outputStream().use { i.copyTo(it) } }
            say("Added the missing gradle/wrapper/gradle-wrapper.jar.")
        }
        val props = File(dir, "gradle-wrapper.properties")
        if (!props.exists()) {
            props.writeText("distributionBase=GRADLE_USER_HOME\ndistributionPath=wrapper/dists\n" +
                "distributionUrl=https\\://services.gradle.org/distributions/gradle-8.9-bin.zip\n" +
                "zipStoreBase=GRADLE_USER_HOME\nzipStorePath=wrapper/dists\n")
            say("The project does not name a Gradle version: using 8.9.")
        }
    }

    /** Turns the usual failures into something readable. */
    fun explain(l: List<String>): String? {
        val t = l.joinToString("\n")
        fun has(vararg s: String) = s.any { t.contains(it, ignoreCase = true) }
        return when {
            has("No space left on device") -> "The phone is out of storage. Free some space and build again."
            has("UnknownHostException", "Unable to resolve host", "Network is unreachable", "Connect timed out", "SocketTimeoutException") ->
                "Could not download what the build needs. Check the internet connection and build again."
            has("OutOfMemoryError", "Daemon disappeared", "daemon has disappeared", "Java heap space") ->
                "The build ran out of memory. Close other apps and build again."
            has("No matching toolchains", "Cannot find a Java installation") ->
                "This project insists on a Java version other than 21. Look for jvmToolchain or toolchain in build.gradle and set it to 21."
            has("Unsupported class file major version") ->
                "This project uses a Gradle version that is too old for Java 21. Use Gradle 8.5 or newer in gradle/wrapper/gradle-wrapper.properties."
            has("NDK", "externalNativeBuild") && has("CXX", "ninja", "cmake") ->
                "This project contains C/C++ code, which this app can't compile."
            has("Failed to read key", "keystore password was incorrect", "KeytoolException") ->
                "Signing failed. Check the keystore on the home screen."
            l.any(::isError) -> "There are errors in the source code. Tap a red line to open the file at that place."
            else -> null
        }
    }

    fun isError(s: String) = s.startsWith("e: ") || s.startsWith("ERROR") || s.contains(": error:") ||
        s.startsWith("FAILURE") || s.startsWith("error:") || s.startsWith("* What went wrong")

    private val place = Regex("(/data/[^:]+\\.\\w+):(\\d+)")

    /** The source file and line named in a compiler message, if it is one of ours. */
    fun location(line: String): Pair<File, Int>? {
        val m = place.find(line) ?: return null
        val f = File(java.net.URLDecoder.decode(m.groupValues[1].replace("+", "%2B"), "UTF-8"))
        val inside = runCatching { f.canonicalPath.startsWith(Dirs.projects.canonicalPath + "/") && f.isFile }.getOrDefault(false)
        return if (inside) f to m.groupValues[2].toInt() else null
    }
}

/** Keeps the build alive while the screen is off or another app is open. */
class BuildService : Service() {
    override fun onBind(i: Intent?): IBinder? = null

    override fun onStartCommand(i: Intent?, flags: Int, id: Int): Int {
        val nm = getSystemService(NotificationManager::class.java)
        nm.createNotificationChannel(NotificationChannel("build", "Builds", NotificationManager.IMPORTANCE_LOW))
        val path = i?.getStringExtra("project")
        val p = path?.let(::File)
        startForeground(1, note("Building ${p?.name ?: ""}", true))
        if (p == null || !Build.begin(p)) { if (Build.state != Build.State.RUNNING) stopSelf(); return START_NOT_STICKY }
        val release = i.getBooleanExtra("release", true)
        val lock = getSystemService(PowerManager::class.java).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "phonebuilder:build")
        lock.acquire(3 * 60 * 60 * 1000L)
        thread(name = "build") {
            val shown = thread(name = "notification") {
                runCatching { while (true) { Thread.sleep(2000); nm.notify(1, note("Building ${p.name}", true)) } }
            }
            try { Build.run(p, release) }
            finally {
                shown.interrupt(); shown.join()
                if (lock.isHeld) lock.release()
                stopForeground(STOP_FOREGROUND_REMOVE)
                val text = when (Build.state) {
                    Build.State.OK -> "${p.name}: APK is ready"
                    Build.State.STOPPED -> null
                    else -> "${p.name}: build failed"
                }
                if (text != null) nm.notify(2, note(text, false))
                stopSelf()
            }
        }
        return START_NOT_STICKY
    }

    private fun note(text: String, ongoing: Boolean): Notification {
        val open = PendingIntent.getActivity(this, 0,
            Intent(this, BuildActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE)
        return Notification.Builder(this, "build").setSmallIcon(R.drawable.ic_build).setContentTitle(text)
            .setContentIntent(open).setOngoing(ongoing).setAutoCancel(!ongoing)
            .setOnlyAlertOnce(true).apply {
                if (ongoing) {
                    val pr = Build.progress; val pc = pr?.percent()
                    setProgress(100, pc ?: 0, pc == null)
                    if (pr != null) setContentText(pr.label())
                }
            }.build()
    }

    companion object {
        fun start(c: Context, project: File, release: Boolean) {
            c.startForegroundService(Intent(c, BuildService::class.java)
                .putExtra("project", project.path).putExtra("release", release))
        }
    }
}
