// Diet DS for Compose. Common code works on Android, desktop and iOS through Compose Multiplatform;
// this build makes the desktop (JVM) target. Android apps can add an androidTarget() or copy src/commonMain.
plugins {
    id("org.jetbrains.kotlin.multiplatform")
    id("org.jetbrains.kotlin.plugin.compose")
    id("org.jetbrains.compose")
}

group = "com.dietdesignsystem"
version = "0.1.0"

kotlin {
    jvm()
    sourceSets {
        commonMain.dependencies {
            implementation(compose.runtime)
            implementation(compose.foundation)
            implementation(compose.ui)
        }
    }
}
