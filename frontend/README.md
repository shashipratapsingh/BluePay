# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

## Android debug APK

The app uses Capacitor to package the Vite build as an Android app. Install Android Studio with the Android SDK and a compatible JDK, then run these commands from `frontend`:

```powershell
npm install
npm run android:sync
Set-Location android
.\gradlew.bat assembleDebug
```

The debug APK is written to `android\app\build\outputs\apk\debug\app-debug.apk`. Open the native project with `npm run android:open`. After changing the web app, run `npm run android:sync` again before building. Camera scanning requests Android camera permission; image selection uses the device picker. Payments remain simulated.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
