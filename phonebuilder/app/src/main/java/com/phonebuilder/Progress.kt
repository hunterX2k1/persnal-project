package com.phonebuilder

import android.net.TrafficStats
import java.io.File
import kotlin.math.exp

/**
 * How far the build is. Gradle reports its task list and each finished task
 * (assets/progress.gradle); tasks are weighted by how long they took in the
 * last build of the project, or by typical times for the first one.
 */
class Progress(private val project: String) {
    enum class Step { TOOLS, PREPARE, COMPILE }

    private val file get() = File(Dirs.root, "timing/$project.txt")
    private val history: Map<String, Long> = runCatching {
        file.readLines().associate { it.substringBefore(' ') to it.substringAfter(' ').toLong() }
    }.getOrDefault(emptyMap())
    private val taken = HashMap<String, Long>()
    private var tasks: List<String> = emptyList()
    private val done = HashSet<String>()
    private var lastDone = 0L
    private var compileStart = 0L
    private var best = 0
    private var toolPercent = -1
    private val netStart = TrafficStats.getUidRxBytes(android.os.Process.myUid())
    var step = Step.PREPARE; private set

    /** Returns true when [line] was meant for us and not for the log. */
    @Synchronized fun line(line: String): Boolean {
        if (!line.startsWith("##PB ")) return false
        val w = line.split(' ')
        when (w[1]) {
            "tasks" -> { tasks = w.drop(2).filter { it.isNotEmpty() }; step = Step.COMPILE; compileStart = now(); lastDone = compileStart }
            "done" -> { done += w[2]; taken[w[2]] = w[3].toLong(); lastDone = now() }
        }
        return true
    }

    /** Gradle's own download prints "...10%...20%" without ending the line. */
    @Synchronized fun partial(text: String) {
        val p = Regex("(\\d+)%").findAll(text).lastOrNull()?.groupValues?.get(1)?.toInt() ?: return
        if (step != Step.COMPILE) { toolPercent = p; step = if (p < 100) Step.TOOLS else Step.PREPARE }
    }

    /** Percent of the current step, or null while the amount of work is unknown. */
    @Synchronized fun percent(): Int? = when (step) {
        Step.TOOLS -> toolPercent
        Step.PREPARE -> null
        Step.COMPILE -> {
            val total = tasks.sumOf(::weight).coerceAtLeast(1)
            var ms = tasks.filter { it in done }.sumOf(::weight).toDouble()
            // Move on smoothly inside a long task, without ever claiming that it is finished.
            tasks.firstOrNull { it !in done }?.let { ms += weight(it) * 0.9 * (1 - exp(-(now() - lastDone) / weight(it).toDouble())) }
            best = maxOf(best, (ms * 100 / total).toInt().coerceIn(0, 99))
            best
        }
    }

    fun label(): String {
        val p = percent()
        return when (step) {
            Step.TOOLS -> "Step 1 of 3: downloading Gradle, $p%"
            Step.PREPARE -> if (toolPercent < 0 && downloaded() < 3_000_000) "Getting ready" else "Step 2 of 3: preparing the project" + downloaded().let { if (it > 3_000_000) ", ${size(it)} downloaded" else "" }
            Step.COMPILE -> "Step 3 of 3: compiling, $p%" + left(p!!)
        }
    }

    private fun downloaded() = (TrafficStats.getUidRxBytes(android.os.Process.myUid()) - netStart).coerceAtLeast(0)

    private fun left(p: Int): String {
        val spent = now() - compileStart
        if (p < 15 || spent < 15_000) return ""
        val s = spent * (100 - p) / p / 1000
        return if (s < 60) ", less than a minute left" else ", about ${(s + 30) / 60} min left"
    }

    private fun weight(task: String): Long = history[task] ?: typical(task.substringAfterLast(':'))

    private fun typical(t: String): Long = when {
        t.startsWith("minify") -> 60_000
        t.startsWith("compile") && t.endsWith("Kotlin") -> 40_000
        t.startsWith("ksp") || t.startsWith("kapt") -> 25_000
        t.startsWith("lintVitalAnalyze") -> 25_000
        t.startsWith("mergeExtDex") || t.startsWith("mergeDex") || t.startsWith("dexBuilder") -> 12_000
        t.contains("Resources") || t.startsWith("package") || t.endsWith("Javac") -> 4_000
        else -> 300
    }

    /** Remembers the times for the next estimate; skipped tasks keep their last real time. */
    @Synchronized fun save() {
        val all = HashMap(history)
        taken.forEach { (t, ms) -> if (ms > (all[t] ?: 0) / 10) all[t] = ms.coerceAtLeast(1) }
        file.parentFile!!.mkdirs()
        file.writeText(all.entries.joinToString("\n") { "${it.key} ${it.value}" })
    }

    private fun now() = android.os.SystemClock.elapsedRealtime()
}
