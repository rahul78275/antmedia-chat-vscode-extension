# AntMedia Chat VS Code Extension

This VS Code extension provides a WebRTC-powered chat interface using Ant Media Server in conference mode.

## Features
- Chat in real-time with others via Ant Media.
- WebView-based UI embedded in VS Code.
- Uses WebRTC Data Channels for messaging.

## Requirements
- Ant Media Server with WebRTCAppEE app name
- HTTPS/WSS-enabled server

## Usage
1. Replace `your-antmedia-server` in `extension.ts` with your actual server domain.
2. Run the extension using `F5` or package with `vsce package`.
3. Launch the command `AntMedia Chat: Open Chat` from the command palette.
