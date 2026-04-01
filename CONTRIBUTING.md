# Contributing

Thanks for your interest in contributing to Cheat Key. This guide covers the basics for getting started.

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [pnpm](https://pnpm.io/)
- [Rust](https://www.rust-lang.org/tools/install)

## Development Setup

1. Clone the repo and install dependencies:

```bash
git clone https://github.com/your-username/cheat-key.git
cd cheat-key
pnpm install
```

2. Start the dev server:

```bash
pnpm tauri dev
```

## Making Changes

- Create a branch from `main` for your work
- Keep commits focused and descriptive
- Run `pnpm lint` before submitting
- Test on at least one platform (macOS, Windows, or Linux)

## Pull Requests

- Describe what changed and why
- Reference any related issues
- Keep PRs small and focused on a single concern

## Reporting Issues

- Check existing issues before opening a new one
- Include steps to reproduce, expected behavior, and actual behavior
- Mention your OS and app version

## Code Style

- TypeScript with strict mode enabled
- Follow the existing patterns in the codebase
- Run `pnpm lint` to catch style issues
