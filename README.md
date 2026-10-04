# Ntangle (Zero-Hassle iPhone Web App)

A completely local, free Progressive Web App (PWA) built to control your Macbook's media, volume, and basic functions remotely from any device on your local network. 

## Features
- **Media Controls:** Natively play/pause (via `nowplaying-cli`) and fast forward / rewind video in your browser using Left/Right arrow key simulation.
- **Keyboard & Remote Login:** Type text and passwords remotely, press Enter to unlock/log in to your Mac after sleep, wake the screen with one tap, or use dedicated Space and Backspace keys. Includes password masking toggle for privacy.
- **Volume & Brightness:** Turn the volume and brightness up/down instantly. Includes a quick mute toggle.
- **Sleep:** Put your Mac to sleep remotely.
- **Battery Status:** Monitor your MacBook's real-time battery percentage and charging state right from the remote.
- **Native iOS Feel:** Haptic feedback, dark mode OLED styling, pinch-to-zoom disabled, and add-to-homescreen support means this feels exactly like a native app.

## Prerequisites
- **Node.js**: The backend is powered by a minimalist Express server.
- **Homebrew**: Used to install the native media-key handler.
- **nowplaying-cli**: Required for the Global Media Keys to function. Install with `brew install nowplaying-cli`. Note: macOS requires you to accept the Xcode Developer Agreement (`sudo xcodebuild -license accept`) before this tool can be installed.
- **macOS Accessibility Permission**: Needed for keyboard simulation (text input, Enter, arrow keys, and brightness). If prompted, allow your terminal app (Terminal, iTerm, or Ghostty) in **System Settings > Privacy & Security > Accessibility**.

## Getting Started
1. Clone this repository to your Macbook.
2. Run `npm install` to install Express.
3. Run `node server.js` (or `npm start`) to start the server.
4. On your iPhone or control device, make sure you are connected to the same Wi-Fi network as the Mac.
5. In your browser, navigate to the local IP output by the server (e.g., `http://10.0.0.X:3000`).
6. *Optional but recommended for iOS:* Tap the 'Share' extension and **Add to Home Screen** to hide the browser UI and get the full native experience.

## Security Warning ⚠️
**Never run this on a public Wi-Fi network (like a coffee shop or hotel).** 
Because this app is designed to be as frictionless as possible for your home, it does not have a username or password. This means *anyone* connected to the same Wi-Fi network as your Mac can navigate to the port and control your Mac's media or sleep state. 

Use this exclusively on a trusted private home network. Currently, there is an open PR opportunity to add basic HTTP Authentication for those who want extra security!
