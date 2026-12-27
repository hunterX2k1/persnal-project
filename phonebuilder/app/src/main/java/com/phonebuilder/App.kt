package com.phonebuilder

import android.app.Application
import java.io.File
import java.io.PrintWriter
import java.io.StringWriter

class App : Application() {
    override fun onCreate() {
        super.onCreate()
        instance = this
        // Keep the last crash so it can be shared from the home screen.
        val next = Thread.getDefaultUncaughtExceptionHandler()
        Thread.setDefaultUncaughtExceptionHandler { t, e ->
            runCatching {
                val w = StringWriter()
                e.printStackTrace(PrintWriter(w))
                Dirs.crash.writeText("Android ${android.os.Build.VERSION.SDK_INT}, ${android.os.Build.MODEL}\n$w")
            }
            next?.uncaughtException(t, e)
        }
    }

    companion object { lateinit var instance: App }
}

/** Every folder the app uses. All of it is private to the app. */
object Dirs {
    val root: File get() = App.instance.filesDir
    val toolchain get() = File(root, "toolchain")
    val jdk get() = File(toolchain, "jdk")
    val aapt2 get() = File(toolchain, "bin/aapt2")
    val sdk get() = File(root, "sdk")
    val home get() = File(root, "home")
    val gradleHome get() = File(home, ".gradle")
    val tmp get() = File(root, "tmp")
    val projects get() = File(root, "projects")
    val out get() = File(root, "out")
    val trash get() = File(root, "trash")
    val keystore get() = File(root, "signing.keystore")
    val crash get() = File(root, "crash.txt")
    val buildLog get() = File(root, "build.log")
}
