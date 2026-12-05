package com.dietdesignsystem.ds

import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontVariation
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.platform.Font
import java.io.File

/** Desktop: loads Diet DS fonts from a folder (and its ui/ and display/ folders). */
class DietFileFonts(private val dir: File) : DietFontSource {
    override fun font(file: String, weight: Int, axes: Map<String, Float>): Font? {
        val f = listOf(File(dir, file), File(dir, "ui/$file"), File(dir, "display/$file")).firstOrNull { it.isFile } ?: return null
        val settings = FontVariation.Settings(*axes.map { (k, v) -> FontVariation.Setting(k, v) }.toTypedArray())
        return Font(f, FontWeight(weight), FontStyle.Normal, settings)
    }
}
