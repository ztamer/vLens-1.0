# VLens POC (React Native + Expo)

This app integrates the `react-native-vlens@0.2.7` SDK with VisionCamera to test:
- Liveness detection
- OCR / National ID scanning
- Simple login to provide API credentials and start a transaction

## Prerequisites
- macOS with Xcode installed and launched at least once
- Apple Developer account (for real device install)
- iPhone with Developer Mode enabled and trusted
- Node 18+ and CocoaPods installed

## First-time setup
1) Ensure Xcode CLI points to full Xcode (not CommandLineTools):

```zsh
sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
xcodebuild -version
```

Also check Xcode > Settings > Locations > Command Line Tools is set to your Xcode.

2) Install pods (already done by prebuild, re-run if needed):

```zsh
cd VlensPOC/ios
pod install
```

3) Install Expo Dev Client in the app (for native modules):

```zsh
cd VlensPOC
npx expo install expo-dev-client
```

## iOS signing (real device)
- Open `VlensPOC/ios/VlensPOC.xcworkspace` in Xcode.
- In the project settings, select the `VlensPOC` TARGET > Signing & Capabilities:
  - Set your Team.
  - Change Bundle Identifier to a unique value (e.g., `com.yourname.vlenspoc`).
  - Make sure your connected iPhone is selected as the run destination.

Alternatively, you can try auto codesigning via CLI:

```zsh
cd VlensPOC
npx expo run:ios --device
```

If it fails due to signing, use the Xcode method above and then try again.

## Run on iPhone
In one terminal (Metro + dev client):

```zsh
cd VlensPOC
npm run start:dev
```

In another terminal (build & install):

```zsh
cd VlensPOC
npm run ios:dev
```

After the app installs, it will connect to Metro. If it doesn’t, open the Camera app and scan the Metro QR, or tap “Enter URL manually” in the dev client and use the URL shown in the Metro terminal.

## Using the app
- In the bottom tabs, open "VLens Login".
- Fill in:
  - API Base URL (defaults to `https://api.vlenseg.com`)
  - API Key
  - Tenancy Name
  - Access Token
  - Transaction ID (pre-filled)
  - Toggles for Liveness Only / National ID Only
- Tap "Start VLens" to launch the capture flow.
- Results will appear in a bottom panel. Success/Errors are shown as JSON for inspection.

## Notes
- iOS minimum deployment target is 16.0 to satisfy `react-native-vision-camera-face-detector` requirements.
- Reanimated is configured in `babel.config.js` and imported once in `app/_layout.tsx`.
- Camera/Microphone permissions are configured in `app.json` (Info.plist).

## Troubleshooting
- If you see `xcodebuild` errors: ensure `xcode-select` points to full Xcode and open Xcode once to finish installation.
- If device install fails: set a unique bundle identifier and a valid Team in Xcode.
- If the camera screen is black: grant camera permission in iOS Settings.
- If Metro cannot connect: ensure the phone and Mac are on the same network; try `npm run start:dev -- --tunnel`.

## Tech versions
- Expo SDK 54
- React Native 0.81
- VisionCamera ^4.7
- react-native-vlens 0.2.7
- iOS deploymentTarget 16.0
