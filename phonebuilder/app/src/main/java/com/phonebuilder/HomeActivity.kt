package com.phonebuilder

import android.app.AlertDialog
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.text.InputType
import android.view.Menu
import android.view.MenuItem
import android.view.WindowManager
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.ScrollView
import java.io.File
import kotlin.concurrent.thread

class HomeActivity : Screen() {
    private lateinit var body: LinearLayout
    private var installing = false
    private val refresh = { show() }

    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        body = column(20)
        setContentView(ScrollView(this).apply { isFillViewport = true; addView(body) })
        if (Dirs.crash.exists()) AlertDialog.Builder(this).setTitle("The app crashed last time")
            .setMessage("Share the crash report so the problem can be fixed?")
            .setPositiveButton("Share") { _, _ -> shareText("crash.txt", Dirs.crash.readText()); Dirs.crash.delete() }
            .setNegativeButton("Discard") { _, _ -> Dirs.crash.delete() }.show()
    }

    override fun onResume() { super.onResume(); Build.listeners.add(refresh); show() }
    override fun onPause() { super.onPause(); Build.listeners.remove(refresh) }

    private var last: Any? = null
    private fun show() {
        val key = listOf(Toolchain.ready(), Toolchain.licenceAccepted(), Build.state, Dirs.keystore.exists(),
            Projects.list().map { it.name to it.lastModified() }, installing)
        if (key == last) return
        last = key
        body.removeAllViews()
        when {
            !Toolchain.licenceAccepted() -> welcome()
            !Toolchain.ready() -> install()
            else -> home()
        }
        invalidateOptionsMenu()
    }

    private fun welcome() = body.run {
        put(text("Build Android apps on this phone", 24f, bold = true))
        put(text("Import a project's source zip, change its files, and turn it into a signed APK. Your source and keystore stay inside this app on your phone.", 16f), 12)
        put(text("You need about 5 GB of free storage. The first build downloads roughly 1 GB, so use Wi-Fi.", 15f, R.color.muted), 12)
        put(text("The Android SDK comes from Google and has its own licence. Read it before you accept.", 15f, R.color.muted), 12)
        put(button("Read the Android SDK licence") {
            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://developer.android.com/studio/terms")))
        }, 8)
        put(button("Accept and set up", true) { Toolchain.acceptLicence(); show() }, 4)
    }

    private fun install() = body.run {
        put(text("Setting up", 24f, bold = true))
        val label = text("Unpacking the compiler. This happens once.", 16f)
        put(label, 12)
        val bar = ProgressBar(this@HomeActivity, null, android.R.attr.progressBarStyleHorizontal)
        put(bar, 16)
        if (!installing) {
            installing = true
            last = null
            thread {
                val r = runCatching {
                    Toolchain.install { runOnUiThread { bar.progress = it; if (it >= 99) label.text = "Almost done" } }
                    val (code, out) = Toolchain.run(listOf(Toolchain.java(), "-version"))
                    if (code != 0) throw java.io.IOException("The compiler does not start on this phone:\n${out.take(800)}")
                }
                runOnUiThread {
                    installing = false; last = null
                    r.fold({ show() }) {
                        Dirs.toolchain.deleteRecursively()
                        body.removeAllViews()
                        body.put(text("Setup failed", 24f, R.color.error, true))
                        body.put(text(it.message ?: it.toString()), 12)
                        body.put(button("Try again", true) { show() }, 16)
                        body.put(button("Share details") { shareText("setup-error.txt", it.stackTraceToString()) })
                    }
                }
            }
        }
    }

    private fun home() = body.run {
        if (Build.state == Build.State.RUNNING) {
            put(button("Building ${Build.project?.name}… Show log") {
                startActivity(Intent(this@HomeActivity, BuildActivity::class.java))
            })
            put(line(), 4)
        }
        put(text("Projects", 22f, bold = true), 4)
        val list = Projects.list()
        if (list.isEmpty()) put(text("No projects yet. Import the zip of your source code to start.", 16f, R.color.muted), 8)
        list.forEach { p ->
            put(row().apply {
                minimumHeight = dp(60)
                put(text(p.name, 17f), weight = 1f)
                put(button("More") { more(p) }.apply { contentDescription = "More actions for ${p.name}" })
                setOnClickListener { openFiles(p) }
                foreground = obtainStyledAttributes(intArrayOf(android.R.attr.selectableItemBackground)).let { a ->
                    a.getDrawable(0).also { a.recycle() }
                }
            }, 4)
            put(line())
        }
        put(button("Import source zip", true) { pickFile(ZIP) }, 20)

        put(text("Signing", 22f, bold = true), 28)
        val s = Signing.get()
        if (s == null) {
            put(text("Add your keystore so your APKs install as updates over earlier versions.", 16f, R.color.muted), 8)
            put(button("Add keystore") { pickFile(KEY) }, 4)
        } else {
            put(text("${s.name}, key ${s.alias}", 16f), 8)
            put(row().apply {
                put(button("Replace") { pickFile(KEY) })
                put(button("Remove") {
                    confirm("Remove the keystore?", "This deletes the copy in this app. Keep your own file safe.", "Remove") { Signing.clear(); show() }
                })
            })
        }
    }

    private fun openFiles(p: File) = startActivity(Intent(this, FilesActivity::class.java).putExtra("project", p.path))

    private fun more(p: File) = choose(p.name, listOf("Build APK", "Open files", "Export as zip", "Rename", "Delete project")) {
        when (it) {
            0 -> BuildActivity.ask(this, p)
            1 -> openFiles(p)
            2 -> { exporting = p; saveAs(EXPORT, "${p.name}.zip", "application/zip") }
            3 -> if (!inUse(p)) askName("Rename project", p.name, "Rename", { n ->
                Projects.checkName(n) ?: if (n != Projects.cleanName(n)) "Use letters, digits, spaces, dots, - and _."
                else if (n != p.name && File(Dirs.projects, n).exists()) "That name is taken." else null
            }) { n -> if (!p.renameTo(File(Dirs.projects, n))) say("That didn't work", "The project could not be renamed."); show() }
            4 -> if (!inUse(p)) confirm("Delete ${p.name}?", "All its files in this app are deleted for good. Export it first if you have no other copy.", "Delete") {
                busy("Deleting…", { p.deleteRecursively(); File(Dirs.out, p.name).deleteRecursively() }) { show() }
            }
        }
    }

    private fun inUse(p: File) = (Build.state == Build.State.RUNNING && Build.project == p).also {
        if (it) say("Build running", "Wait for the build of this project to finish, or stop it.")
    }

    private var exporting: File? = null

    override fun onSaveInstanceState(o: Bundle) { super.onSaveInstanceState(o); o.putString("exporting", exporting?.path) }
    override fun onRestoreInstanceState(o: Bundle) { super.onRestoreInstanceState(o); exporting = o.getString("exporting")?.let(::File) }

    override fun onActivityResult(code: Int, result: Int, data: Intent?) {
        val uri = data?.data
        if (result != RESULT_OK || uri == null) return
        when (code) {
            ZIP -> {
                val name = nameOf(uri).removeSuffix(".zip").removeSuffix("-source")
                askName("Project name", Projects.freeName(name), "Import", { Projects.checkName(it) ?: if (File(Dirs.projects, Projects.cleanName(it)).exists()) "That name is taken." else null }) { n ->
                    busy("Importing…", { Projects.importZip(open(uri, this), n) }) { p ->
                        show()
                        if (Projects.gradleRoot(p) == null) say("Imported, but it may not build",
                            "There is no settings.gradle or settings.gradle.kts in this zip, so it doesn't look like an Android Gradle project.")
                        else openFiles(p)
                    }
                }
            }
            KEY -> askKeystore(uri)
            EXPORT -> exporting?.let { p ->
                busy("Exporting…", { Projects.zip(p, contentResolver.openOutputStream(uri, "wt")!!) }) { toast("Saved ${p.name}.zip") }
            }
        }
    }

    private fun askKeystore(uri: Uri) {
        val name = nameOf(uri)
        val tmp = File(cacheDir, "new.keystore")
        fun secret(label: String) = EditText(this).apply {
            hint = label; inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD
        }
        val pass = secret("Keystore password")
        val keyPass = secret("Key password (leave empty if the same)")
        val box = column().apply {
            setPadding(dp(20), dp(8), dp(20), 0)
            put(text("Debug keystores made by Android Studio use the password “android”.", 14f, R.color.muted)); put(pass, 8); put(keyPass, 4)
        }
        val d = AlertDialog.Builder(this).setTitle(name).setView(box).setPositiveButton("Next", null).setNegativeButton("Cancel", null).create()
        d.window?.setFlags(WindowManager.LayoutParams.FLAG_SECURE, WindowManager.LayoutParams.FLAG_SECURE)
        d.setOnDismissListener { if (!d.isShowing && !saving) tmp.delete() }
        d.show()
        d.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener {
            val sp = pass.text.toString(); val kp = keyPass.text.toString().ifEmpty { sp }
            if (sp.isEmpty()) { pass.error = "Enter the password."; return@setOnClickListener }
            fun save(alias: String) {
                saving = true
                busy("Checking the key…", {
                    try { Signing.save(tmp, name, sp, alias, kp) } finally { tmp.delete(); saving = false }
                }) { toast("Keystore saved"); show() }
            }
            busy("Checking the password…", {
                open(uri, this).use { i -> tmp.outputStream().use { i.copyTo(it) } }
                Signing.aliases(tmp, sp)
            }) { keys ->
                saving = true
                d.dismiss()
                if (keys.size == 1) save(keys[0]) else choose("Which key?", keys) { save(keys[it]) }
            }
        }
    }
    private var saving = false

    override fun onCreateOptionsMenu(m: Menu): Boolean {
        if (Toolchain.ready()) { m.add(0, 1, 0, "Free up storage"); m.add(0, 2, 0, "Share last build log"); m.add(0, 3, 0, "About") }
        return true
    }

    override fun onPrepareOptionsMenu(m: Menu): Boolean { m.clear(); return onCreateOptionsMenu(m) }

    override fun onOptionsItemSelected(i: MenuItem): Boolean {
        when (i.itemId) {
            1 -> if (Build.state == Build.State.RUNNING) say("Build running", "Wait for the build to finish first.") else
                busy("Measuring…", { listOf(Dirs.gradleHome, Dirs.sdk, Dirs.trash).map { d -> d.walk().filter { it.isFile }.sumOf { it.length() } } }) { (g, s, t) ->
                    choose("Free up storage", listOf("Downloaded libraries and caches: ${size(g)}", "Android SDK: ${size(s)}", "Recently deleted files: ${size(t)}")) { n ->
                        confirm("Delete this?", if (n == 2) "These files can't be restored afterwards." else "The next build downloads it again.", "Delete") {
                            busy("Deleting…", {
                                when (n) { 0 -> Dirs.gradleHome.deleteRecursively(); 2 -> Dirs.trash.deleteRecursively()
                                    else -> { Dirs.sdk.deleteRecursively(); Toolchain.acceptLicence() } }
                            }) { toast("Done") }
                        }
                    }
                }
            2 -> if (Dirs.buildLog.exists()) shareText("build-log.txt", Dirs.buildLog.readText()) else toast("There is no build log yet.")
            3 -> say("APK Builder ${packageManager.getPackageInfo(packageName, 0).versionName}",
                "Includes OpenJDK 21 (GPLv2 with Classpath Exception) and aapt2 (Apache 2.0), as packaged by the Termux project.\n\n" +
                    File(Dirs.toolchain, "NOTICE.txt").takeIf { it.exists() }?.readText().orEmpty())
        }
        return true
    }

    companion object { const val ZIP = 1; const val KEY = 2; const val EXPORT = 3 }
}
