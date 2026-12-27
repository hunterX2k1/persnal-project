package com.phonebuilder

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.view.Menu
import android.view.MenuItem
import android.view.View
import android.view.ViewGroup
import android.widget.BaseAdapter
import android.widget.HorizontalScrollView
import android.widget.LinearLayout
import android.widget.ListView
import android.widget.TextView
import java.io.File

/** File manager for one project. */
class FilesActivity : Screen() {
    private lateinit var project: File
    private lateinit var dir: File
    private var items: List<File> = emptyList()
    private val selected = LinkedHashSet<File>()
    private var filter: String? = null

    private lateinit var path: TextView
    private lateinit var empty: TextView
    private lateinit var listView: ListView
    private lateinit var bar: LinearLayout

    private val adapter = object : BaseAdapter() {
        override fun getCount() = items.size
        override fun getItem(i: Int) = items[i]
        override fun getItemId(i: Int) = i.toLong()
        override fun getView(i: Int, old: View?, parent: ViewGroup): View {
            val f = items[i]
            val v = old as? LinearLayout ?: row().apply {
                setPadding(dp(20), dp(10), dp(20), dp(10)); minimumHeight = dp(56)
                put(column().apply { put(text("", 16f)); put(text("", 13f, R.color.muted)) }, weight = 1f)
                put(text("✓", 20f, R.color.accent, true))
            }
            val col = v.getChildAt(0) as LinearLayout
            (col.getChildAt(0) as TextView).text = if (f.isDirectory) "${f.name}/" else f.name
            (col.getChildAt(1) as TextView).text = when {
                filter != null -> f.parentFile!!.relativeTo(project).path.ifEmpty { "Top folder" }
                f.isDirectory -> (f.list()?.size ?: 0).let { if (it == 1) "1 item" else "$it items" }
                else -> "${size(f.length())}, ${date(f.lastModified())}"
            }
            v.getChildAt(1).visibility = if (f in selected) View.VISIBLE else View.INVISIBLE
            v.setBackgroundColor(getColor(if (f in selected) R.color.line else android.R.color.transparent))
            return v
        }
    }

    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        project = File(intent.getStringExtra("project")!!)
        dir = b?.getString("dir")?.let(::File)?.takeIf { it.isDirectory } ?: project
        b?.getStringArrayList("selected")?.mapTo(selected, ::File)
        filter = b?.getString("filter")
        title = project.name
        actionBar?.setDisplayHomeAsUpEnabled(true)

        val top = column()
        path = text("", 14f, R.color.muted).apply { setPadding(dp(20), dp(4), dp(20), dp(12)) }
        top.put(HorizontalScrollView(this).apply { isHorizontalScrollBarEnabled = false; addView(path) })
        top.put(line())
        empty = text("This folder is empty.", 16f, R.color.muted).apply { setPadding(dp(20), dp(24), dp(20), 0) }
        top.put(empty)
        listView = ListView(this).apply { divider = null; adapter = this@FilesActivity.adapter }
        top.put(listView, weight = 1f)
        top.put(line())
        bar = row().apply { setPadding(dp(8), dp(4), dp(8), dp(4)) }
        top.put(bar)
        setContentView(top)

        listView.setOnItemClickListener { _, _, i, _ ->
            val f = items[i]
            when {
                selected.isNotEmpty() -> toggle(f)
                f.isDirectory -> { filter = null; dir = f; load(); listView.setSelection(0) }
                else -> openFile(f)
            }
        }
        listView.setOnItemLongClickListener { _, _, i, _ -> toggle(items[i]); true }
    }

    override fun onSaveInstanceState(o: Bundle) {
        super.onSaveInstanceState(o)
        o.putString("dir", dir.path); o.putString("filter", filter)
        o.putStringArrayList("selected", ArrayList(selected.map { it.path }))
        o.putString("saving", saving?.path)
    }

    override fun onRestoreInstanceState(o: Bundle) { super.onRestoreInstanceState(o); saving = o.getString("saving")?.let(::File) }

    override fun onResume() { super.onResume(); load() }

    private fun toggle(f: File) { if (!selected.remove(f)) selected.add(f); load() }

    private fun load() {
        if (!project.isDirectory) { finish(); return }
        while (!dir.isDirectory) dir = dir.parentFile!!
        val order = compareBy<File>({ !it.isDirectory }, { it.name.lowercase() })
        val q = filter
        items = if (q == null) (dir.listFiles() ?: emptyArray()).sortedWith(order)
        else project.walkTopDown().onEnter { it == project || it.name !in setOf("build", ".gradle", ".kotlin") }
            .filter { it != project && it.name.contains(q, true) }.take(500).sortedWith(order).toList()
        selected.retainAll { it.exists() }
        path.text = if (q != null) "Names containing “$q”"
        else (listOf(project.name) + dir.relativeTo(project).path.split('/').filter { it.isNotEmpty() }).joinToString("  ›  ")
        empty.text = if (q != null) "No file or folder has that in its name." else "This folder is empty."
        empty.visibility = if (items.isEmpty()) View.VISIBLE else View.GONE
        adapter.notifyDataSetChanged()
        actions()
        invalidateOptionsMenu()
    }

    private fun actions() {
        bar.removeAllViews()
        val c = clip
        when {
            selected.isNotEmpty() -> {
                bar.put(button("Delete") { delete() }, weight = 1f)
                bar.put(button("Copy") { cut(false) }, weight = 1f)
                bar.put(button("Move") { cut(true) }, weight = 1f)
                bar.put(button("More") { more() }, weight = 1f)
            }
            c != null && filter == null -> {
                bar.put(button("Cancel") { clip = null; load() }, weight = 1f)
                bar.put(button("${if (c.move) "Move" else "Copy"} ${count(c.files.size)} here", true) {
                    busy("Working…", { c.files.filter { it.exists() }.forEach { Projects.paste(it, dir, c.move) } }) { clip = null; load() }
                }, weight = 2f)
            }
            else -> {
                bar.put(button("Add") { add() }, weight = 1f)
                bar.put(button("Build APK", true) { BuildActivity.ask(this, project) }, weight = 2f)
            }
        }
    }

    private fun count(n: Int) = if (n == 1) "1 item" else "$n items"

    private fun add() = choose("Add to ${dir.name}", listOf("Files from this phone", "New file", "New folder", "Contents of a zip")) {
        val taken = { n: String -> Projects.checkName(n) ?: if (File(dir, n).exists()) "That name is taken." else null }
        when (it) {
            0 -> pickFile(ADD, true)
            1 -> askName("New file", "", "Create", taken) { n -> attempt { File(dir, n).createNewFile() }; load(); openFile(File(dir, n)) }
            2 -> askName("New folder", "", "Create", taken) { n -> attempt { File(dir, n).mkdirs() }; load() }
            3 -> pickFile(UNZIP)
        }
    }

    private fun attempt(f: () -> Unit) = runCatching(f).onFailure { say("That didn't work", it.message ?: "$it") }

    private fun delete() {
        val s = selected.toList()
        confirm(if (s.size == 1) "Delete ${s[0].name}?" else "Delete ${s.size} items?",
            "You can bring this back from “Recently deleted” in the menu.", "Delete") {
            busy("Deleting…", { s.filter { it.exists() }.forEach(Projects::delete) }) { selected.clear(); load(); toast("Deleted ${count(s.size)}") }
        }
    }

    private fun cut(move: Boolean) {
        clip = Clip(selected.toList(), move); selected.clear(); filter = null; load()
        toast("Open the folder where it should go")
    }

    private fun more() {
        val one = selected.singleOrNull()
        val names = if (one != null) listOf("Rename", "Save to phone") + (if (one.isFile) listOf("Replace with another file") else emptyList()) + "Select all"
        else listOf("Select all")
        choose(one?.name ?: count(selected.size), names) {
            when (names[it]) {
                "Rename" -> askName("Rename", one!!.name, "Rename", { n ->
                    Projects.checkName(n) ?: if (n != one.name && File(one.parentFile, n).exists()) "That name is taken." else null
                }) { n -> if (!one.renameTo(File(one.parentFile, n))) say("That didn't work", "The item could not be renamed."); selected.clear(); load() }
                "Save to phone" -> { saving = one; saveAs(SAVE, if (one!!.isDirectory) "${one.name}.zip" else one.name, if (one.isDirectory) "application/zip" else "application/octet-stream") }
                "Replace with another file" -> { saving = one; pickFile(REPLACE) }
                "Select all" -> { selected.addAll(items); load() }
            }
        }
    }
    private var saving: File? = null

    private fun openFile(f: File) {
        if (!f.isFile) return
        val text = f.length() < 2_000_000 && f.inputStream().use { i -> val b = ByteArray(4096); val n = i.read(b); (0 until maxOf(n, 0)).none { b[it] == 0.toByte() } }
        if (text) startActivity(Intent(this, EditorActivity::class.java).putExtra("file", f.path))
        else say(f.name, "This is not a text file (${size(f.length())}), so it can't be edited here. Hold it to delete, move or replace it.")
    }

    override fun onActivityResult(code: Int, result: Int, data: Intent?) {
        if (result != RESULT_OK || data == null) return
        val uris = data.clipData?.let { c -> (0 until c.itemCount).map { c.getItemAt(it).uri } } ?: listOfNotNull(data.data)
        if (uris.isEmpty()) return
        when (code) {
            ADD -> {
                val named = uris.map { it to nameOf(it) }
                val clash = named.count { File(dir, it.second).exists() }
                if (clash == 0) copyIn(named, false)
                else android.app.AlertDialog.Builder(this).setTitle(if (clash == 1) "1 file already exists here" else "$clash files already exist here")
                    .setMessage("Replaced files can be restored from “Recently deleted”.")
                    .setPositiveButton("Replace") { _, _ -> copyIn(named, true) }
                    .setNeutralButton("Keep both") { _, _ -> copyIn(named, false) }.setNegativeButton("Cancel", null).show()
            }
            UNZIP -> busy("Unpacking…", {
                val tmp = File(Dirs.projects, ".unzip").apply { deleteRecursively(); mkdirs() }
                try {
                    java.util.zip.ZipInputStream(open(uris[0], this).buffered()).use { unzip(it, tmp) }
                    val got = tmp.listFiles()!!
                    if (got.isEmpty()) throw java.io.IOException("This is not a zip file, or it is empty.")
                    got.forEach { Projects.paste(it, dir, true) }
                } finally { tmp.deleteRecursively() }
            }) { load() }
            REPLACE -> saving?.let { f -> busy("Replacing…", { write(uris[0], f) }) { selected.clear(); load(); toast("Replaced ${f.name}") } }
            SAVE -> saving?.let { f ->
                busy("Saving…", {
                    val o = contentResolver.openOutputStream(uris[0], "wt")!!
                    if (f.isDirectory) Projects.zip(f, o) else o.use { f.inputStream().use { i -> i.copyTo(it) } }
                }) { selected.clear(); load(); toast("Saved") }
            }
        }
    }

    /** Reads the new content fully before the old file goes to "Recently deleted". */
    private fun write(from: Uri, to: File) {
        val tmp = File(cacheDir, "incoming")
        open(from, this).use { i -> tmp.outputStream().use { i.copyTo(it) } }
        if (to.exists()) Projects.delete(to)
        tmp.copyTo(to); tmp.delete()
    }

    private fun copyIn(files: List<Pair<Uri, String>>, replace: Boolean) {
        val into = dir
        busy("Adding…", { files.forEach { (u, n) -> write(u, if (replace) File(into, n) else Projects.free(into, n)) } }) {
            load(); toast("Added ${count(files.size)}")
        }
    }

    override fun onCreateOptionsMenu(m: Menu): Boolean {
        m.add(0, 1, 0, "Find"); m.add(0, 2, 0, "Recently deleted")
        return true
    }

    override fun onOptionsItemSelected(i: MenuItem): Boolean {
        when (i.itemId) {
            android.R.id.home -> finish()
            1 -> askName("Find by name", filter ?: "", "Find") { selected.clear(); filter = it; load() }
            2 -> {
                val d = Projects.deleted().filter { it.original.path.startsWith(project.path + "/") }
                if (d.isEmpty()) say("Recently deleted", "Nothing has been deleted from this project.")
                else choose("Tap to restore", d.map { "${it.original.relativeTo(project).path}\n${date(it.time)}" }) { n ->
                    attempt { toast("Restored ${Projects.restore(d[n]).name}") }; load()
                }
            }
        }
        return true
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() = when {
        selected.isNotEmpty() -> { selected.clear(); load() }
        filter != null -> { filter = null; load() }
        dir != project -> { dir = dir.parentFile!!; load() }
        else -> finish()
    }

    class Clip(val files: List<File>, val move: Boolean)
    companion object {
        var clip: Clip? = null
        const val ADD = 1; const val SAVE = 2; const val REPLACE = 3; const val UNZIP = 4
    }
}
