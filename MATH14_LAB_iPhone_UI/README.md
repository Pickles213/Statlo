# Statlo — Engineering Data Analysis

A responsive **iPhone and browser app** for the six MATH 14 Engineering Data Analysis activities. The interface uses React Native and Expo Router (SDK 58). A local Python server calculates every statistical result.

**Prepared for:** Johana Ingrid B. Calingasan · BSCpE 3-2

## Highlights

- Six study calculators, clean searchable activity directory, adaptive forms, sample datasets.
- Python-backed probability, sampling, CLT, estimation and confidence interval computations.
- Probability bars, heatmap, shaded normal curve, interval plot (native SVG/Views).
- Recent 30 results saved locally and reopening restores the inputs and answers.
- PDF export through the iOS share sheet and the browser print dialog.
- Automatic Python connection and a Test connection button in every activity.
- Pixel-art study scenes, a warm paper canvas, tactile controls, and desktop reading rails that collapse on smaller screens.

## Requirements

- Windows PC with Python 3.10+, Node.js 22.13+, npm and the project ZIP.
- iPhone with Expo Go supporting Expo SDK 58.
- Both devices on the **same trusted Wi-Fi**, with Windows allowed to accept inbound Python connections on the private network.

## Start — Windows

1. Extract the project ZIP somewhere accessible.
2. Open `backend/start_windows.bat`. Keep it running. Or run `cd backend` then `python server.py`.
3. Run these commands in PowerShell at the app's root directory. Sign in with the same Expo account you use in Expo Go.

   ```powershell
   npm.cmd ci
   npx.cmd expo login
   npx.cmd expo start --lan --port 8082
   ```

   The first run requires internet to download dependencies.
4. Install **Expo Go** from the iOS App Store and scan the Expo QR with the iPhone Camera.
5. Open an activity, enter your values, and select **Calculate results**. Statlo finds Python using the computer address from the Expo preview. Use **Test connection** in the activity to check Python.

If your iPhone cannot connect, check that both devices use the same Wi-Fi and that the Python window is still open. Allow Python through Windows Defender Firewall on the **Private** network if prompted.

## Open in a browser

1. Start the Python server in a terminal with `python backend/server.py --host 127.0.0.1`.
2. In a second terminal at the app root, run `npm.cmd ci` and then `npm.cmd run web -- --localhost --port 8081`.
3. Open `http://localhost:8081`, choose an activity, and select **Calculate results**. Use **Test connection** in the activity to check Python.

You can open [design_preview.html](design_preview.html) directly to view the landing design. Its calculator and history links open the running Expo app.

## Important limitations

- This is **source code, not an IPA or standalone App Store app**. It runs on iPhone in Expo Go after installation of dependencies.
- Python runs on the laptop; mathematical calculations do not work when the Python server is off or the iPhone cannot reach it.
- The application is **not an AI word-problem solver**: input the numerical values for each module. It supports different valid datasets/parameters rather than arbitrary pasted questions.
- The UI targets Expo SDK 58. The lockfile records the verified dependency versions.
- Windows iOS build is not included. Creating a standalone installable iPhone app requires a signing/build workflow (such as EAS Build) and Apple provisioning.
- Local tests check the Python engine. A physical iPhone Expo Go run and PDF share are **not verified in this environment**.

## Project structure

```
app/                    Expo Router screens (Home, Explore, History, Activity)
components/             Native UI, calculator cards, native graphs, results
constants/              Design tokens
context/                Persisted calculation history
lib/                    Module definitions, API client and PDF report
backend/calculations.py Original Python statistical engine
backend/server.py       Python HTTP API on the trusted local network
backend/test_engine.py  Python unit tests
```

## Test Python calculations

```bash
cd backend
python -m unittest -v test_engine.py
```

## Design direction

Original pixel-art landscapes introduce the study workflow. Warm paper, regular-weight Inter headings, IBM Plex Mono labels, and compact tactile keys carry through the calculator screens. The letter grid uses Departure Mono. Font licenses are bundled in `assets/fonts`.
