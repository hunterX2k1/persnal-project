package com.phonebuilder

import android.app.Activity
import android.app.AlertDialog
import android.content.Intent
import android.content.res.ColorStateList
import android.graphics.Typeface
import android.net.Uri
import android.provider.OpenableColumns
import android.text.InputType
import android.view.Gravity
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import androidx.core.content.FileProvider
import java.io.File
import java.text.DateFormat
import java.util.Date
import kotlin.concurrent.thread

abstract class Screen : Activity() {
    fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()

    fun column(pad: Int = 0) = LinearLayout(this).apply {
        orientation = LinearLayout.VERTICAL; setPadding(dp(pad), dp(pad), dp(pad), dp(pad))
    }
    fun row() = LinearLayout(this).apply { gravity = Gravity.CENTER_VERTICAL }

    fun text(s: CharSequence, size: Float = 15f, color: Int = R.color.ink, bold: Boolean = false) = TextView(this).apply {
        text = s; textSize = size; setTextColor(getColor(color))
        if (bold) typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL)
    }

    fun button(s: String, main: Boolean = false, click: () -> Unit) =
        Button(this, null, if (main) android.R.attr.buttonStyle else android.R.attr.borderlessButtonStyle).apply {
            text = s; isAllCaps = false; textSize = 15f
            if (main) {
                backgroundTintList = ColorStateList.valueOf(getColor(R.color.accent)); setTextColor(getColor(R.color.on_accent))
            } else setTextColor(getColor(R.color.accent))
            setOnClickListener { click() }
        }

    fun line() = View(this).apply {
        setBackgroundColor(getColor(R.color.line)); layoutParams = LinearLayout.LayoutParams(MATCH_PARENT, 1)
    }

    fun LinearLayout.put(v: View, top: Int = 0, weight: Float = 0f): View {
        val across = orientation == LinearLayout.HORIZONTAL
        val lp = when {
            weight > 0 && across -> LinearLayout.LayoutParams(0, WRAP_CONTENT, weight)
            weight > 0 -> LinearLayout.LayoutParams(MATCH_PARENT, 0, weight)
            across -> LinearLayout.LayoutParams(WRAP_CONTENT, WRAP_CONTENT)
            else -> LinearLayout.LayoutParams(MATCH_PARENT, v.layoutParams?.height ?: WRAP_CONTENT)
        }
        lp.topMargin = dp(top)
        addView(v, lp)
        return v
    }

    fun toast(s: String) = Toast.makeText(this, s, Toast.LENGTH_LONG).show()

    fun say(title: String, message: String) {
        if (!isFinishing) AlertDialog.Builder(this).setTitle(title).setMessage(message).setPositiveButton("OK", null).show()
    }

    fun confirm(title: String, message: String?, yes: String, action: () -> Unit) {
        AlertDialog.Builder(this).setTitle(title).setMessage(message)
            .setPositiveButton(yes) { _, _ -> action() }.setNegativeButton("Cancel", null).show()
    }

    fun choose(title: String, options: List<String>, pick: (Int) -> Unit) {
        AlertDialog.Builder(this).setTitle(title).setItems(options.toTypedArray()) { _, i -> pick(i) }
            .setNegativeButton("Cancel", null).show()
    }

    /** Asks for a file name; stays open while [check] returns a problem. */
    fun askName(title: String, start: String, yes: String, check: (String) -> String? = Projects::checkName, done: (String) -> Unit) {
        val edit = EditText(this).apply {
            setText(start); inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS
            setSingleLine(); val dot = start.lastIndexOf('.'); setSelection(0, if (dot > 0) dot else start.length)
        }
        val box = column().apply { setPadding(dp(20), dp(8), dp(20), 0); put(edit) }
        val d = AlertDialog.Builder(this).setTitle(title).setView(box).setPositiveButton(yes, null).setNegativeButton("Cancel", null).create()
        d.window?.setSoftInputMode(android.view.WindowManager.LayoutParams.SOFT_INPUT_STATE_VISIBLE)
        d.show()
        d.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener {
            val v = edit.text.toString().trim(); val bad = check(v)
            if (bad != null) edit.error = bad else { d.dismiss(); done(v) }
        }
        edit.requestFocus()
    }

    /** Runs [work] off the main thread behind a small dialog, then [done] with the result. */
    fun <T> busy(message: String, work: () -> T, done: (T) -> Unit) {
        val d = AlertDialog.Builder(this).setMessage(message).setCancelable(false).show()
        thread {
            val r = runCatching(work)
            runOnUiThread {
                if (isDestroyed) return@runOnUiThread
                d.dismiss()
                r.fold(done) { say("That didn't work", it.message ?: it.toString()) }
            }
        }
    }

    fun nameOf(uri: Uri): String =
        contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use {
            if (it.moveToFirst()) it.getString(0) else null
        }?.replace('/', '_') ?: uri.lastPathSegment?.substringAfterLast('/') ?: "file"

    fun pickFile(code: Int, many: Boolean = false) = startActivityForResult(
        Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*")
            .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, many), code)

    fun saveAs(code: Int, name: String, type: String) = startActivityForResult(
        Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(type).putExtra(Intent.EXTRA_TITLE, name), code)

    fun uriFor(f: File): Uri = FileProvider.getUriForFile(this, "$packageName.files", f)

    fun shareText(name: String, body: String) {
        val f = File(cacheDir, "share/$name").apply { parentFile!!.mkdirs(); writeText(body) }
        share(f, "text/plain")
    }

    fun share(f: File, type: String) = startActivity(Intent.createChooser(
        Intent(Intent.ACTION_SEND).setType(type).putExtra(Intent.EXTRA_STREAM, uriFor(f))
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION), null))
}

fun size(b: Long) = when {
    b < 1024 -> "$b B"
    b < 1048576 -> "${b / 1024} KB"
    else -> "%.1f MB".format(b / 1048576.0)
}

fun date(ms: Long): String = DateFormat.getDateTimeInstance(DateFormat.MEDIUM, DateFormat.SHORT).format(Date(ms))

fun open(uri: Uri, c: android.content.Context) =
    c.contentResolver.openInputStream(uri) ?: throw java.io.IOException("The file could not be opened.")
