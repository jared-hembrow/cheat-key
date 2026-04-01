# Changelog

## 2026-04-02

- **build(scripts):** Add build script that runs `pnpm tauri build` and optionally copies the artifact to a destination directory

## 2026-03-29

- **feat(polish-distribution):** Add custom branded app icons, keyboard navigation (arrow keys, number keys, Escape), cross-cheatsheet search overlay (Cmd+K), React.memo/useMemo performance optimizations with LRU cache, production bundle config with release profile, and ErrorBoundary crash resilience
- **feat(react-ui):** Add app shell layout with header/content flex structure, CSS reset with dark mode support, EmptyState component with directory path display, Loading spinner component, and CheatsheetContext provider wiring
- **feat(scaffolding):** Initialize Vite + React + Tauri V2 project with TypeScript, configure window defaults (720x520, centered), verify frontend build and Rust backend compile
