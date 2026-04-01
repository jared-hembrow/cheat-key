# Cheat Key

A lightweight desktop app for quickly viewing markdown cheatsheets. Summon it instantly with a global hotkey, browse your sheets, and dismiss it just as fast.

## Features

- **Global hotkey** — Show/hide the app with `Ctrl+Shift+Space` (customizable)
- **Markdown rendering** — Full GitHub Flavored Markdown with syntax-highlighted code blocks
- **Tabbed navigation** — Switch between cheatsheets with clicks or keyboard shortcuts
- **Full-text search** — Search across all sheets with `Ctrl/Cmd+K` or `/`
- **Live reload** — Edit `.md` files in any editor and changes appear instantly
- **Keyboard driven** — Arrow keys, number keys, Tab, and Escape for fast navigation
- **Theming** — Light, dark, and system-auto modes using the Nord color palette
- **Persistent settings** — Hotkey, directory, and theme preferences are saved between sessions
- **Cross-platform** — Builds for macOS, Windows, and Linux

## Tech Stack

- **Tauri V2** — Rust backend for native performance, global shortcuts, and filesystem watching
- **React 19** — Frontend UI
- **Vite** — Fast dev server and bundler
- **TypeScript** — Strict type checking throughout
- **pnpm** — Package manager

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [pnpm](https://pnpm.io/)
- [Rust](https://www.rust-lang.org/tools/install) (for building the Tauri backend)

## Getting Started

Install dependencies:

```bash
pnpm install
```

Run in development mode:

```bash
pnpm tauri dev
```

## Building

Create a production build:

```bash
pnpm tauri build
```

Or use the custom build script, which optionally copies the output to a destination:

```bash
node scripts/build.mjs              # build in place
node scripts/build.mjs --dest /Applications  # build and copy to /Applications
```

Build outputs by platform:

- **macOS** — `.app` bundle in `src-tauri/target/release/bundle/macos/`
- **Windows** — NSIS installer in `src-tauri/target/release/bundle/nsis/`
- **Linux** — `.deb` package in `src-tauri/target/release/bundle/deb/`

## Usage

1. Launch the app — it runs in the background
2. Press the hotkey (default `Ctrl+Shift+Space`) to show the window
3. Browse cheatsheets on the Index page or click a tab to open one
4. Press `Ctrl/Cmd+K` to search across all sheets
5. Press `Escape` or the hotkey again to hide the window

Place your `.md` cheatsheet files in the configured directory (default `~/Documents/cheat-key/`). The directory can be changed in Settings (`Ctrl/Cmd+,`).

## Keyboard Shortcuts

- `Ctrl+Shift+Space` — Toggle app visibility (global, customizable)
- `Left/Right` or `Tab/Shift+Tab` — Switch tabs
- `1`–`9` — Jump to a specific tab
- `Ctrl/Cmd+K` or `/` — Open search
- `Ctrl/Cmd+,` — Open settings
- `Escape` — Hide window

## License

MIT
