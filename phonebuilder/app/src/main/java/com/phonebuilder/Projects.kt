package com.phonebuilder

import java.io.File
import java.io.InputStream
import java.io.OutputStream
import java.util.zip.ZipEntry
import java.util.zip.ZipInputStream
import java.util.zip.ZipOutputStream

object Projects {
    private val generated = setOf("build", ".gradle", ".kotlin")

    fun list(): List<File> =
        Dirs.projects.listFiles { f -> f.isDirectory }?.sortedByDescending { it.lastModified() } ?: emptyList()

    fun cleanName(raw: String) =
        raw.replace(Regex("[^A-Za-z0-9._ -]"), "_").trim(' ', '.').take(60).ifEmpty { "Project" }

    fun freeName(raw: String): String {
        val name = cleanName(raw)
        return generateSequence(1) { it + 1 }.map { if (it == 1) name else "$name ($it)" }
            .first { !File(Dirs.projects, it).exists() }
    }

    fun importZip(input: InputStream, name: String): File {
        Dirs.projects.mkdirs()
        val tmp = File(Dirs.projects, ".import").apply { deleteRecursively(); mkdirs() }
        try {
            ZipInputStream(input.buffered()).use { unzip(it, tmp) }
            val top = tmp.listFiles()!!.filter { it.name != "__MACOSX" }
            if (top.isEmpty()) throw java.io.IOException("This is not a zip file, or it is empty.")
            val src = if (top.size == 1 && top[0].isDirectory) top[0] else tmp
            val dest = File(Dirs.projects, freeName(name))
            if (!src.renameTo(dest)) throw java.io.IOException("Could not save the project.")
            return dest
        } finally {
            tmp.deleteRecursively()
        }
    }

    /** The folder that holds settings.gradle(.kts); zips often have it one or two levels down. */
    fun gradleRoot(project: File): File? =
        project.walkTopDown().maxDepth(3).onEnter { it.name !in generated }
            .filter { it.name == "settings.gradle" || it.name == "settings.gradle.kts" }
            .minByOrNull { it.path.count { c -> c == '/' } }?.parentFile

    /** Zips a file or folder without the generated build output. */
    fun zip(src: File, out: OutputStream) = ZipOutputStream(out.buffered()).use { z ->
        src.walkTopDown().onEnter { it == src || it.name !in generated }.filter { it.isFile }.forEach { f ->
            z.putNextEntry(ZipEntry(src.name + "/" + f.relativeTo(src).path))
            f.inputStream().use { it.copyTo(z) }
            z.closeEntry()
        }
    }

    // ---- file operations ----

    fun checkName(name: String): String? = when {
        name.isBlank() -> "Enter a name."
        name == "." || name == ".." || name.contains('/') || name.contains('\u0000') -> "That name is not allowed."
        else -> null
    }

    /** Picks "name (2).ext" when the name is taken. */
    fun free(dir: File, name: String): File {
        val plain = File(dir, name)
        if (!plain.exists()) return plain
        val dot = name.lastIndexOf('.').takeIf { it > 0 } ?: name.length
        return generateSequence(2) { it + 1 }
            .map { File(dir, "${name.substring(0, dot)} ($it)${name.substring(dot)}") }.first { !it.exists() }
    }

    fun paste(src: File, dir: File, move: Boolean) {
        val s = src.canonicalPath
        if (src.isDirectory && (dir.canonicalPath + "/").startsWith("$s/"))
            throw java.io.IOException("Can't put the folder ${src.name} inside itself.")
        if (move && src.parentFile?.canonicalPath == dir.canonicalPath) return
        val dest = free(dir, src.name)
        if (move) { if (!src.renameTo(dest)) throw java.io.IOException("Could not move ${src.name}.") }
        else if (!src.copyRecursively(dest)) throw java.io.IOException("Could not copy ${src.name}.")
    }

    // Deleted items are kept so that a slip of the finger can be undone.
    class Deleted(val holder: File) {
        val item: File? get() = File(holder, "item").listFiles()?.firstOrNull()
        val original: File get() = File(Dirs.projects, File(holder, "path.txt").readText())
        val time: Long get() = holder.name.substringBefore('-').toLongOrNull() ?: 0
    }

    fun delete(f: File) {
        val holder = generateSequence(0) { it + 1 }.map { File(Dirs.trash, "${System.currentTimeMillis()}-$it") }.first { !it.exists() }
        val box = File(holder, "item").apply { mkdirs() }
        File(holder, "path.txt").writeText(f.relativeTo(Dirs.projects).path)
        if (!f.renameTo(File(box, f.name))) {
            holder.deleteRecursively()
            throw java.io.IOException("Could not delete ${f.name}.")
        }
    }

    fun deleted(): List<Deleted> =
        (Dirs.trash.listFiles() ?: emptyArray()).map(::Deleted)
            .filter { it.item != null && File(it.holder, "path.txt").exists() }.sortedByDescending { it.time }

    fun restore(d: Deleted): File {
        val to = d.original
        to.parentFile!!.mkdirs()
        val dest = free(to.parentFile!!, to.name)
        if (!d.item!!.renameTo(dest)) throw java.io.IOException("Could not restore ${to.name}.")
        d.holder.deleteRecursively()
        return dest
    }
}
