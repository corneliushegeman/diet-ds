pluginManagement {
    repositories { google(); mavenCentral(); gradlePluginPortal() }
    plugins {
        id("org.jetbrains.kotlin.multiplatform") version "2.1.21"
        id("org.jetbrains.kotlin.plugin.compose") version "2.1.21"
        id("org.jetbrains.compose") version "1.8.2"
    }
}
dependencyResolutionManagement { repositories { google(); mavenCentral() } }
rootProject.name = "diet-ds-compose"
