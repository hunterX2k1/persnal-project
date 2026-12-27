package com.phonebuilder

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import java.io.File
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

/** The user's keystore. Passwords are stored encrypted with a hardware-backed key. */
object Signing {
    private val prefs get() = App.instance.getSharedPreferences("signing", Context.MODE_PRIVATE)

    class Info(val name: String, val alias: String, val storePass: String, val keyPass: String)

    fun get(): Info? {
        if (!Dirs.keystore.exists()) return null
        return runCatching {
            Info(prefs.getString("name", "keystore")!!, prefs.getString("alias", null)!!,
                open(prefs.getString("sp", null)!!), open(prefs.getString("kp", null)!!))
        }.getOrNull()
    }

    // A waiting Gradle process still has the previous passwords.
    private fun forget() { if (Build.state != Build.State.RUNNING) Build.killTools() }

    fun clear() { forget(); Dirs.keystore.delete(); prefs.edit().clear().commit() }

    private val fail = Regex("(?i)password was incorrect|password verification failed|Cannot recover key|keystore was tampered")

    private fun keytool(store: File, sp: String, kp: String, vararg args: String) = Toolchain.run(
        listOf(File(Dirs.jdk, "bin/keytool").path, *args, "-keystore", store.path, "-storepass:env", "PB_SP") ,
        mapOf("PB_SP" to sp, "PB_KP" to kp, "LC_ALL" to "C"))

    /** Aliases of the private keys in the store. Throws with a readable message. */
    fun aliases(store: File, storePass: String): List<String> {
        val (code, out) = keytool(store, storePass, storePass, "-list")
        if (code != 0) throw java.io.IOException(
            if (fail.containsMatchIn(out)) "The keystore password is wrong." else "This file can't be read as a keystore.")
        val keys = out.lines().filter { it.contains("PrivateKeyEntry") }.map { it.substringBefore(',') }
        if (keys.isEmpty()) throw java.io.IOException("This keystore has no signing key in it.")
        return keys
    }

    /** Checks the key password by using the key, then saves everything. */
    fun save(store: File, name: String, storePass: String, alias: String, keyPass: String) {
        val (code, _) = keytool(store, storePass, keyPass, "-certreq", "-alias", alias, "-keypass:env", "PB_KP")
        if (code != 0) throw java.io.IOException("The key password is wrong.")
        forget()
        store.copyTo(Dirs.keystore, overwrite = true)
        prefs.edit().putString("name", name).putString("alias", alias)
            .putString("sp", seal(storePass)).putString("kp", seal(keyPass)).commit()
    }

    private fun key(): SecretKey {
        val ks = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        (ks.getKey("signing", null) as? SecretKey)?.let { return it }
        return KeyGenerator.getInstance("AES", "AndroidKeyStore").apply {
            init(KeyGenParameterSpec.Builder("signing", KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build())
        }.generateKey()
    }

    private fun seal(s: String): String {
        val c = Cipher.getInstance("AES/GCM/NoPadding").apply { init(Cipher.ENCRYPT_MODE, key()) }
        return Base64.encodeToString(c.iv + c.doFinal(s.toByteArray()), Base64.NO_WRAP)
    }

    private fun open(s: String): String {
        val b = Base64.decode(s, Base64.NO_WRAP)
        val c = Cipher.getInstance("AES/GCM/NoPadding").apply { init(Cipher.DECRYPT_MODE, key(), GCMParameterSpec(128, b, 0, 12)) }
        return String(c.doFinal(b, 12, b.size - 12))
    }
}
