package com.phonebuilder

import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import androidx.test.uiautomator.By
import androidx.test.uiautomator.UiDevice
import androidx.test.uiautomator.Until
import org.junit.Assert.*
import org.junit.Before
import org.junit.FixMethodOrder
import org.junit.Test
import org.junit.runner.RunWith
import org.junit.runners.MethodSorters
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.File
import java.util.zip.ZipEntry
import java.util.zip.ZipOutputStream

@RunWith(AndroidJUnit4::class)
@FixMethodOrder(MethodSorters.NAME_ASCENDING)
class EndToEndTest {
    private val inst = InstrumentationRegistry.getInstrumentation()
    private val ctx = inst.targetContext
    private val ui = UiDevice.getInstance(inst)
    private val sample get() = File(Dirs.projects, "Sample")

    @Before fun setUp() {
        if (!Toolchain.ready()) { Toolchain.acceptLicence(); Toolchain.install() }
        ui.executeShellCommand("pm grant ${ctx.packageName} android.permission.POST_NOTIFICATIONS")
        if (!sample.exists()) Projects.importZip(ByteArrayInputStream(sampleZip()), "Sample")
    }

    private fun sampleZip(): ByteArray {
        val files = mapOf(
            "settings.gradle" to "pluginManagement { repositories { google(); mavenCentral(); gradlePluginPortal() } }\n" +
                "dependencyResolutionManagement { repositories { google(); mavenCentral() } }\ninclude ':app'\n",
            "build.gradle" to "plugins {\n id 'com.android.application' version '8.5.2' apply false\n id 'org.jetbrains.kotlin.android' version '1.9.24' apply false\n}\n",
            "local.properties" to "sdk.dir=C\\:\\\\Users\\\\me\\\\Android\\\\Sdk\n",
            "app/build.gradle" to "plugins { id 'com.android.application'; id 'org.jetbrains.kotlin.android' }\n" +
                "android { namespace 'com.sample'; compileSdk 34\n defaultConfig { applicationId 'com.sample'; minSdk 26; targetSdk 34; versionCode 7; versionName '1.7' }\n" +
                " compileOptions { sourceCompatibility 17; targetCompatibility 17 }\n kotlinOptions { jvmTarget = '17' } }\n",
            "app/src/main/AndroidManifest.xml" to "<manifest xmlns:android=\"http://schemas.android.com/apk/res/android\"><application android:label=\"@string/name\">" +
                "<activity android:name=\".Main\" android:exported=\"true\"/></application></manifest>\n",
            "app/src/main/res/values/s.xml" to "<resources><string name=\"name\">Sample</string></resources>\n",
            "app/src/main/java/com/sample/Main.kt" to "package com.sample\nclass Main : android.app.Activity()\n",
            "app/src/main/java/com/sample/Unused.kt" to "package com.sample\nclass Unused\n")
        val b = ByteArrayOutputStream()
        ZipOutputStream(b).use { z -> files.forEach { (n, t) -> z.putNextEntry(ZipEntry("Sample-1.7-source/$n")); z.write(t.toByteArray()); z.closeEntry() } }
        return b.toByteArray()
    }

    private fun shot(name: String) {
        Thread.sleep(700)
        // The runner copies this folder out of the app afterwards.
        val f = File(ctx.filesDir, "shots/$name.png").apply { parentFile!!.mkdirs() }
        inst.uiAutomation.takeScreenshot().let { bmp -> f.outputStream().use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) } }
    }

    private fun tap(text: String) = (ui.wait(Until.findObject(By.text(text)), 15000) ?: throw AssertionError("“$text” is not on screen")).click()
    private fun sees(text: String) = assertNotNull("“$text” is not on screen", ui.wait(Until.findObject(By.textContains(text)), 15000))
    private fun launch() { ctx.startActivity(Intent(ctx, HomeActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK)) }

    @Test fun a_fileOperations() {
        val evil = ByteArrayOutputStream().also { b -> ZipOutputStream(b).use { it.putNextEntry(ZipEntry("../../evil.txt")); it.write(1); it.closeEntry() } }.toByteArray()
        assertTrue(runCatching { Projects.importZip(ByteArrayInputStream(evil), "Evil") }.isFailure)
        assertFalse(File(Dirs.root, "evil.txt").exists())
        assertTrue(runCatching { Projects.importZip(ByteArrayInputStream("not a zip".toByteArray()), "Bad") }.isFailure)

        val t = File(sample, "tmp/inner").apply { mkdirs() }
        File(t, "a.txt").writeText("one")
        Projects.paste(File(t, "a.txt"), t, false)
        assertEquals("one", File(t, "a (2).txt").readText())
        assertTrue(runCatching { Projects.paste(File(sample, "tmp"), t, true) }.isFailure)
        assertTrue(File(t, "a.txt").exists())
        Projects.delete(File(sample, "tmp"))
        assertFalse(File(sample, "tmp").exists())
        Projects.restore(Projects.deleted().first())
        assertEquals("one", File(t, "a.txt").readText())
        Projects.delete(File(sample, "tmp"))
        assertEquals(sample, Projects.gradleRoot(sample))
    }

    private fun keystore(type: String, store: String, key: String): File {
        val f = File(ctx.cacheDir, "t.$type").apply { delete() }
        val (c, out) = Toolchain.run(listOf(File(Dirs.jdk, "bin/keytool").path, "-genkeypair", "-keystore", f.path, "-storetype", type,
            "-storepass", store, "-keypass", key, "-alias", "mykey", "-keyalg", "RSA", "-validity", "1000", "-dname", "CN=Test"))
        assertEquals(out, 0, c)
        return f
    }

    @Test fun b_keystores() {
        val jks = keystore("JKS", "storepass", "otherpass")
        assertEquals("The keystore password is wrong.", runCatching { Signing.aliases(jks, "nope12") }.exceptionOrNull()?.message)
        assertEquals("The key password is wrong.", runCatching { Signing.save(jks, "x", "storepass", "mykey", "storepass") }.exceptionOrNull()?.message)
        assertTrue(runCatching { Signing.aliases(File(sample, "settings.gradle"), "x") }.isFailure)
        assertEquals(listOf("mykey"), Signing.aliases(jks, "storepass"))
        Signing.save(jks, "release.jks", "storepass", "mykey", "otherpass")
        assertEquals("otherpass", Signing.get()!!.keyPass)
    }

    @Test fun c_manageFilesOnScreen() {
        launch(); sees("Projects"); shot("1-home")
        tap("Sample"); sees("settings.gradle"); shot("2-files")
        tap("app/"); tap("src/"); tap("main/"); tap("java/"); tap("com/"); tap("sample/")
        sees("Unused.kt")
        ui.findObject(By.text("Unused.kt")).longClick(); sees("Move"); shot("3-selected")
        tap("Delete"); sees("Delete Unused.kt?"); ui.findObject(By.clazz("android.widget.Button").text(java.util.regex.Pattern.compile("(?i)delete"))).click()
        assertTrue(ui.wait(Until.gone(By.text("Unused.kt")), 10000))
        assertFalse(File(sample, "app/src/main/java/com/sample/Unused.kt").exists())
        tap("Add"); tap("New file")
        ui.wait(Until.findObject(By.clazz("android.widget.EditText")), 10000).text = "Added.kt"
        ui.findObject(By.text(java.util.regex.Pattern.compile("(?i)create"))).click()
        ui.wait(Until.gone(By.text("New file")), 10000)
        ui.wait(Until.findObject(By.clazz("android.widget.EditText")), 10000).text = "package com.sample\nclass Added\n"
        shot("4-editor")
        ui.findObject(By.text(java.util.regex.Pattern.compile("(?i)save"))).click()
        Thread.sleep(1000)
        assertEquals("package com.sample\nclass Added\n", File(sample, "app/src/main/java/com/sample/Added.kt").readText())
    }

    private val seen = ArrayList<Int>()

    private fun build(): Build.State {
        BuildService.start(ctx, sample, true)
        val end = System.currentTimeMillis() + 25 * 60 * 1000
        while (Build.state != Build.State.RUNNING && System.currentTimeMillis() < end) Thread.sleep(50)
        ctx.startActivity(Intent(ctx, BuildActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        seen.clear()
        var shot = false
        while (Build.state == Build.State.RUNNING && System.currentTimeMillis() < end) {
            val p = Build.progress!!
            val pc = p.percent()
            if (p.step == Progress.Step.COMPILE && pc != null) seen += pc
            android.util.Log.i("PhoneBuilderTest", "${(System.currentTimeMillis() - Build.started) / 1000}s ${p.label()}")
            if (!shot && pc != null && pc in 30..90 && p.step == Progress.Step.COMPILE) { shot = true; shot("7-progress") }
            Thread.sleep(1000)
        }
        android.util.Log.i("PhoneBuilderTest", "build took ${(Build.ended - Build.started) / 1000}s")
        return Build.state
    }

    @Suppress("DEPRECATION")
    @Test fun d_buildSignedApk() {
        assertEquals(Build.lines().takeLast(60).joinToString("\n"), Build.State.OK, build())
        assertTrue("percentages: $seen", seen.size > 5 && seen == seen.sorted() && seen.last() > 50)
        assertTrue("progress lines stay out of the log", Build.lines().none { it.startsWith("##PB") })
        android.util.Log.i("PhoneBuilderTest", File(Dirs.gradleHome, "gradle.properties").readText())
        val apk = Build.apks.single()
        val info = ctx.packageManager.getPackageArchiveInfo(apk.path, PackageManager.GET_SIGNATURES)!!
        assertEquals("com.sample", info.packageName); assertEquals(7, info.versionCode)
        val (_, pem) = Toolchain.run(listOf(File(Dirs.jdk, "bin/keytool").path, "-exportcert", "-rfc", "-keystore", Dirs.keystore.path, "-storepass", "storepass", "-alias", "mykey"))
        val body = pem.substringAfter("-----BEGIN CERTIFICATE-----").substringBefore("-----END").filterNot(Char::isWhitespace)
        assertArrayEquals(android.util.Base64.decode(body, 0), info.signatures[0].toByteArray())
        val dex = java.util.zip.ZipFile(apk).use { z -> z.entries().asSequence().filter { it.name.endsWith(".dex") }.map { String(z.getInputStream(it).readBytes(), Charsets.ISO_8859_1) }.joinToString("") }
        assertTrue("added file is compiled", dex.contains("Lcom/sample/Added;"))
        assertFalse("deleted file is gone", dex.contains("Lcom/sample/Unused;"))
        sees("APK is ready"); shot("5-built")
    }

    @Test fun e_errorsPointToTheLine() {
        File(sample, "app/src/main/java/com/sample/Added.kt").writeText("package com.sample\nclass Added {\n  val x: Int = \"no\"\n}\n")
        assertEquals(Build.State.FAILED, build())
        val at = Build.lines().mapNotNull(Build::location).first()
        Signing.get()!!.let { assertEquals("mykey", it.alias) }
        assertEquals("Added.kt", at.first.name); assertEquals(3, at.second)
        sees("Build failed"); sees("Added.kt:3"); shot("6-error")
    }

    @Test fun f_stop() {
        BuildService.start(ctx, sample, true)
        while (Build.lines().none { it.startsWith("Running") }) Thread.sleep(100)
        Thread.sleep(1000); assertEquals(Build.State.RUNNING, Build.state); Build.stop()
        val end = System.currentTimeMillis() + 20000
        while (Build.state == Build.State.RUNNING && System.currentTimeMillis() < end) Thread.sleep(200)
        assertEquals(Build.State.STOPPED, Build.state)
        Thread.sleep(1000)
        val left = Toolchain.run(listOf("/system/bin/sh", "-c", "ps -A -o ARGS | grep GradleDaemon | grep -v grep")).second
        assertEquals("nothing keeps running after Stop", "", left.trim())
        // Stopping must not break the next build.
        File(sample, "app/src/main/java/com/sample/Added.kt").writeText("package com.sample\nclass Added\n")
        assertEquals(Build.lines().takeLast(40).joinToString("\n"), Build.State.OK, build())
    }
}
