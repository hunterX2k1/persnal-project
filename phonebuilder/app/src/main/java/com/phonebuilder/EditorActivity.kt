package com.phonebuilder

import android.app.AlertDialog
import android.graphics.Typeface
import android.os.Bundle
import android.text.InputType
import android.view.Gravity
import android.view.Menu
import android.view.MenuItem
import android.widget.EditText
import java.io.File

/** Plain text editor. Line endings are kept as they were. */
class EditorActivity : Screen() {
    private lateinit var file: File
    private lateinit var edit: EditText
    private var saved = ""
    private var crlf = false
    private var find = ""

    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        file = File(intent.getStringExtra("file")!!)
        if (!file.isFile) { finish(); return }
        title = file.name
        actionBar?.setDisplayHomeAsUpEnabled(true)
        val raw = file.readText()
        crlf = raw.contains("\r\n")
        saved = if (crlf) raw.replace("\r\n", "\n") else raw
        edit = EditText(this).apply {
            id = 1; typeface = Typeface.MONOSPACE; textSize = 13f; background = null; gravity = Gravity.TOP
            isSaveEnabled = false // big files don't fit in saved state; rotation doesn't restart this screen
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_MULTI_LINE or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS
            setPadding(dp(16), dp(8), dp(16), dp(8)); setText(saved)
        }
        setContentView(edit)
        edit.post { goTo(intent.getIntExtra("line", 0)) }
    }

    private fun goTo(line: Int) {
        if (line <= 0) return
        var at = 0
        val s = edit.text.toString()
        repeat(line - 1) { val n = s.indexOf('\n', at); if (n < 0) return@repeat; at = n + 1 }
        val end = s.indexOf('\n', at).let { if (it < 0) s.length else it }
        edit.requestFocus(); edit.setSelection(at, end)
    }

    private fun dirty() = edit.text.toString() != saved

    private fun save(): Boolean = runCatching {
        val s = edit.text.toString()
        // Write beside the file first, so a full disk can't destroy the original.
        val tmp = File(file.parentFile, ".${file.name}.tmp")
        try {
            tmp.writeText(if (crlf) s.replace("\n", "\r\n") else s)
            if (!tmp.renameTo(file)) throw java.io.IOException("The file could not be replaced.")
        } finally { tmp.delete() }
        saved = s; toast("Saved")
    }.onFailure { say("Not saved", it.message ?: "$it") }.isSuccess

    override fun onCreateOptionsMenu(m: Menu): Boolean {
        m.add(0, 1, 0, "Save").setShowAsAction(MenuItem.SHOW_AS_ACTION_ALWAYS)
        m.add(0, 2, 0, "Find"); m.add(0, 3, 0, "Find next"); m.add(0, 4, 0, "Go to line")
        return true
    }

    override fun onOptionsItemSelected(i: MenuItem): Boolean {
        when (i.itemId) {
            android.R.id.home -> leave()
            1 -> save()
            2 -> askName("Find", find, "Find", { if (it.isEmpty()) "Enter some text." else null }) { find = it; next() }
            3 -> next()
            4 -> askName("Go to line", "", "Go", { if ((it.toIntOrNull() ?: 0) < 1) "Enter a line number." else null }) { goTo(it.toInt()) }
        }
        return true
    }

    private fun next() {
        if (find.isEmpty()) return
        val s = edit.text.toString()
        var at = s.indexOf(find, edit.selectionEnd, true)
        if (at < 0) at = s.indexOf(find, 0, true)
        if (at < 0) toast("“$find” is not in this file") else { edit.requestFocus(); edit.setSelection(at, at + find.length) }
    }

    private fun leave() {
        if (!dirty()) { finish(); return }
        AlertDialog.Builder(this).setTitle("Save changes to ${file.name}?")
            .setPositiveButton("Save") { _, _ -> if (save()) finish() }
            .setNegativeButton("Discard") { _, _ -> finish() }.setNeutralButton("Cancel", null).show()
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() = leave()
}
