#!/bin/bash
# ===== BUILD APK ANDROID TV — Des Chiffres et des Lettres =====
# Prérequis : Node.js 18+, Java 17+, Android SDK (API 34), Gradle

set -e

echo "🎮 Build APK — Des Chiffres et des Lettres"
echo "=========================================="

# 1. Installer les dépendances
npm install

# 2. Ajouter la plateforme Android (si pas déjà fait)
if [ ! -d "android" ]; then
    npx cap add android
fi

# 3. Copier le manifest TV personnalisé
# (fusionner android-manifest-snippet.xml dans android/app/src/main/AndroidManifest.xml)

# 4. Synchroniser les fichiers web vers android
npx cap sync android

# 5. Build APK debug (pour test)
echo "🔨 Build APK debug..."
cd android
./gradlew assembleDebug
cd ..

echo ""
echo "✅ APK debug généré :"
echo "   android/app/build/outputs/apk/debug/app-debug.apk"
echo ""
echo "📲 Pour installer sur une Android TV en réseau :"
echo "   adb connect <IP_TV>:5555"
echo "   adb install android/app/build/outputs/apk/debug/app-debug.apk"
echo ""
echo "🏪 Pour le release (Play Store) :"
echo "   cd android && ./gradlew bundleRelease"
