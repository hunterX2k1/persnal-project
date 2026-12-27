package com.phonebuilder

import android.content.Intent
import android.content.pm.PackageInfo
import android.content.pm.PackageManager
import android.graphics.Typeface
import android.net.Uri
import android.os.Bundle
import android.view.Menu
import android.view.MenuItem
import android.view.View
import android.view.ViewGroup
import android.widget.AbsListView
import android.widget.BaseAdapter
import android.widget.LinearLayout
import android.widget.ListView
import android.widget.ProgressBar
import android.widget.TextView
import java.io.File

class BuildActivity : Screen() {
    private var lines: List<String> = emptyList()
    private var errorsOnly = false
    private lateinit var status: TextView
    private lateinit var detail: TextView
    private lateinit var results: LinearLayout
    private lateinit var bar: ProgressBar
    private lateinit var log: ListView
    private var saving: File? = null
    private var shown: Build.State? = null
    private val update = { refresh() }
    private val tick = object : Runnable { override fun run() { header(); log.postDelayed(this, 1000) } }

    private val adapter = object : BaseAdapter() {
        override fun getCount() = lines.size
        override fun getItem(i: Int) = lines[i]
        override fun getItemId(i: Int) = i.toLong()
        override fun getView(i: Int, old: View?, parent: ViewGroup): View {
            val v = old as? TextView ?: text("", 12f).apply { typeface = Typeface.MONOSPACE; setPadding(dp(16), dp(3), dp(16), dp(3)) }
            v.text = lines[i].replace("file://" + Dirs.projects.path + "/", "").replace(Dirs.projects.path + "/", "")
            v.setTextColor(getColor(if (Build.isError(lines[i])) R.color.error else R.color.muted))
            return v
        }
    }

    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        actionBar?.setDisplayHomeAsUpEnabled(true)
        saving = b?.getString("saving")?.let(::File)
        val top = column()
        val head = column(20).apply { setPadding(dp(20), dp(4), dp(20), dp(12)) }
        status = text("", 22f, bold = true); detail = text("", 15f, R.color.muted); results = column()
        bar = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply { max = 100 }
        head.put(status); head.put(bar, 4); head.put(detail, 4); head.put(results, 4)
        top.put(head); top.put(line())
        log = ListView(this).apply {
            divider = null; transcriptMode = AbsListView.TRANSCRIPT_MODE_NORMAL; adapter = this@BuildActivity.adapter
            setOnItemClickListener { _, _, i, _ ->
                Build.location(lines[i])?.let { (f, l) ->
                    startActivity(Intent(this@BuildActivity, EditorActivity::class.java).putExtra("file", f.path).putExtra("line", l))
                }
            }
        }
        top.put(log, weight = 1f)
        setContentView(top)
    }

    override fun onSaveInstanceState(o: Bundle) { super.onSaveInstanceState(o); o.putString("saving", saving?.path) }
    override fun onResume() { super.onResume(); shown = null; Build.listeners.add(update); refresh(); tick.run() }
    override fun onPause() { super.onPause(); Build.listeners.remove(update); log.removeCallbacks(tick) }

    private fun header() {
        title = Build.project?.name ?: "Build"
        val s = ((if (Build.ended > 0) Build.ended else System.currentTimeMillis()) - Build.started) / 1000
        val time = if (s >= 60) "${s / 60} min ${s % 60} s" else "$s s"
        val pr = Build.progress; val pc = pr?.percent()
        bar.visibility = if (Build.state == Build.State.RUNNING) View.VISIBLE else View.GONE
        bar.isIndeterminate = pc == null
        if (pc != null) bar.setProgress(pc, true)
        status.text = when (Build.state) {
            Build.State.IDLE -> "No build yet"
            Build.State.RUNNING -> pc?.takeIf { pr.step == Progress.Step.COMPILE }?.let { "Building, $it%" } ?: "Building"
            Build.State.OK -> "APK is ready"
            Build.State.FAILED -> "Build failed"; Build.State.STOPPED -> "Build stopped"
        }
        status.setTextColor(getColor(if (Build.state == Build.State.FAILED) R.color.error else R.color.ink))
        detail.text = when (Build.state) {
            Build.State.IDLE -> ""
            Build.State.RUNNING -> "${pr?.label() ?: ""}\n$time so far. You can leave this screen; the build goes on."
            Build.State.FAILED -> Build.hint ?: "The log below shows why."
            else -> "Took $time."
        }
    }

    private fun refresh() {
        lines = Build.lines().let { if (errorsOnly) it.filter(Build::isError) else it }
        adapter.notifyDataSetChanged()
        header()
        if (shown == Build.state) return
        shown = Build.state
        results.removeAllViews()
        when (Build.state) {
            Build.State.RUNNING -> results.put(button("Stop") { confirm("Stop the build?", null, "Stop") { Build.stop() } })
            Build.State.OK -> Build.apks.forEach(::result)
            Build.State.FAILED, Build.State.STOPPED -> Build.project?.let { p -> results.put(button("Build again", true) { ask(this, p) }) }
            else -> {}
        }
        // After a failure, show the first error instead of the end of the log.
        val first = lines.indexOfFirst { Build.location(it) != null && Build.isError(it) }.takeIf { it >= 0 } ?: lines.indexOfFirst(Build::isError)
        if (Build.state == Build.State.FAILED && first >= 0) log.post { log.setSelection(first) }
    }

    @Suppress("DEPRECATION")
    private fun signers(p: PackageInfo?) = p?.signatures?.map { it.toCharsString() }?.toSet() ?: emptySet()

    @Suppress("DEPRECATION")
    private fun result(f: File) {
        val new = packageManager.getPackageArchiveInfo(f.path, PackageManager.GET_SIGNATURES)
        val old = new?.let { runCatching { packageManager.getPackageInfo(it.packageName, PackageManager.GET_SIGNATURES) }.getOrNull() }
        val a = signers(new); val b = signers(old)
        val note = when {
            new == null -> "This APK is not signed, so it can't be installed. Add a keystore on the home screen."
            old == null -> "Not installed on this phone yet."
            a.isNotEmpty() && b.isNotEmpty() && a != b -> "The installed copy was signed with a different key. Android will refuse this update. Uninstalling the old copy would delete its data."
            new.versionCode < old.versionCode -> "A newer version (${old.versionName}) is installed. Android will refuse this one. Raise versionCode in the app's build.gradle."
            else -> "Updates the installed version ${old.versionName}. Its data stays."
        }
        results.put(text(f.name, 16f, bold = true), 8)
        results.put(text(listOfNotNull(new?.let { "${it.packageName} ${it.versionName} (${it.versionCode})" }, size(f.length())).joinToString(", "), 14f, R.color.muted))
        results.put(text(note, 14f, R.color.muted), 4)
        results.put(row().apply {
            if (new != null) put(button("Install", true) { install(f) })
            put(button("Save to phone") { saving = f; saveAs(1, f.name, APK) })
            put(button("Share") { share(f, APK) })
        }, 4)
    }

    private fun install(f: File) {
        if (!packageManager.canRequestPackageInstalls()) {
            confirm("Allow installing apps", "Android asks you to allow this once for APK Builder. Then come back and tap Install again.", "Open settings") {
                startActivity(Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:$packageName")))
            }
            return
        }
        startActivity(Intent(Intent.ACTION_VIEW).setDataAndType(uriFor(f), APK).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION))
    }

    override fun onActivityResult(code: Int, result: Int, data: Intent?) {
        val to = data?.data ?: return; val f = saving ?: return
        if (result == RESULT_OK) busy("Saving…", { contentResolver.openOutputStream(to, "wt")!!.use { o -> f.inputStream().use { it.copyTo(o) } } }) { toast("Saved") }
    }

    override fun onCreateOptionsMenu(m: Menu): Boolean {
        m.add(0, 1, 0, "Show errors only").isCheckable = true
        m.add(0, 2, 0, "Share log")
        return true
    }

    override fun onOptionsItemSelected(i: MenuItem): Boolean {
        when (i.itemId) {
            android.R.id.home -> finish()
            1 -> { errorsOnly = !errorsOnly; i.isChecked = errorsOnly; refresh() }
            2 -> if (Dirs.buildLog.exists()) shareText("build-log.txt", Dirs.buildLog.readText())
        }
        return true
    }

    companion object {
        const val APK = "application/vnd.android.package-archive"

        fun ask(s: Screen, project: File) {
            if (Build.state == Build.State.RUNNING) { s.startActivity(Intent(s, BuildActivity::class.java)); return }
            s.choose("Build ${project.name}", listOf("Release APK (to use and share)", "Debug APK (for testing)")) {
                BuildService.start(s, project, it == 0)
                s.startActivity(Intent(s, BuildActivity::class.java))
            }
        }
    }
}
