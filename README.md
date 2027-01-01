# Des Chiffres et des Lettres — Google TV / Android TV

Jeu HTML5/JavaScript inspiré de l'émission télévisée, optimisé pour le format **16:9** avec support **4K** et un **padding de 100px**.

## 🎮 Fonctionnalités

- **Des Chiffres** (Le Compte est Bon) : 6 plaques, 45 secondes pour atteindre la cible
- **Des Lettres** (Le Mot le Plus Long) : 10 lettres, 30 secondes pour trouver les mots
- Interface fidèle à l'émission TV (couleurs bleu/or, plaques blanches, lettres bleues/orange)
- Optimisé Google TV / Android TV (navigation télécommande)

## 📐 Spécifications visuelles

| Paramètre | Valeur |
|-----------|--------|
| Ratio | 16:9 (1920×1080, 3840×2160) |
| Padding | 100px sur tous les côtés |
| Unité de base | `--u: min(1vh, 0.5625vw)` — s'adapte auto en 4K |

## 🛠️ Installation & Build APK

### 1. Prérequis
```bash
# Node.js 18+, Java 17+, Android SDK
npm install
```

### 2. Développement local
```bash
npm start
# Ouvrir http://localhost:3000
```

### 3. Build APK Android TV
```bash
# Ajouter la plateforme Android
npx cap add android

# Synchroniser les fichiers web
npx cap sync android

# Build l'APK (debug)
cd android && ./gradlew assembleDebug

# Build l'APK release (pour Play Store)
cd android && ./gradlew assembleRelease
```

L'APK sera dans `android/app/build/outputs/apk/`.

### 4. Configuration Android TV dans AndroidManifest.xml

Dans `android/app/src/main/AndroidManifest.xml`, ajouter :

```xml
<uses-feature android:name="android.software.leanback" android:required="true" />
<uses-feature android:name="android.hardware.touchscreen" android:required="false" />

<application
    android:banner="@drawable/banner"
    android:icon="@mipmap/ic_launcher"
    android:label="@string/app_name"
    android:theme="@style/AppTheme">
    
    <activity
        android:name=".MainActivity"
        android:configChanges="orientation|keyboardHidden|screenSize"
        android:exported="true"
        android:screenOrientation="landscape">
        <intent-filter>
            <action android:name="android.intent.action.MAIN" />
            <category android:name="android.intent.category.LAUNCHER" />
            <category android:name="android.intent.category.LEANBACK_LAUNCHER" />
        </intent-filter>
    </activity>
</application>
```

## 📁 Structure du projet

```
├── index.html          # Page principale
├── css/
│   └── style.css       # Styles 16:9 / 4K / padding 100px
├── js/
│   ├── data.js         # Dictionnaire, tirages, utilitaires
│   ├── chiffres.js     # Logique Le Compte est Bon
│   ├── lettres.js      # Logique Le Mot le Plus Long
│   └── main.js         # Navigation & initialisation
├── assets/
│   ├── img/            # Images (à ajouter)
│   └── sounds/         # Sons (à ajouter)
├── capacitor.config.json
└── package.json
```

## 🎯 Pour la Google Play Store (Android TV)

1. Créer une icône banner 320×180px (`banner.png`)
2. Captures d'écran 1920×1080
3. Déclarer le support TV dans la console Play Developer
4. L'APK doit cibler API 26+ et supporter `LEANBACK_LAUNCHER`
