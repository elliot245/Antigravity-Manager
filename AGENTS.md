# Repository Guidelines

## Project Structure & Module Organization
- `src/`: React + TypeScript frontend. Key areas include `src/pages` (routes), `src/components` (UI), `src/stores` (Zustand state), and `src/i18n` (localization).
- `src-tauri/`: Rust backend and desktop wrapper. Core Rust code lives in `src-tauri/src`, with app configuration in `src-tauri/tauri.conf.json`.
- `public/`: Static assets used by the Vite frontend (e.g., `public/icon.png`).
- `docs/`: Documentation assets like screenshots (`docs/images`).
- `Casks/`: Homebrew cask definitions for packaging/distribution.

## Build, Test, and Development Commands
- `npm install`: Install frontend dependencies.
- `npm run dev`: Start the Vite dev server for the frontend only.
- `npm run tauri dev`: Run the full desktop app (requires Rust toolchain).
- `npm run build`: Typecheck (`tsc`) and build the production frontend bundle.
- `npm run preview`: Serve the production frontend build locally.
- `npm run tauri build`: Produce platform installers via the Tauri CLI.

## Coding Style & Naming Conventions
- TypeScript is strict (`tsconfig.json`), so keep types explicit and avoid unused locals/params.
- Follow existing formatting in each file; TS/TSX generally uses 2-space indentation and single-quote imports.
- Component names are `PascalCase`, hooks/stores use `useThing` (e.g., `useAccountStore`), and Rust functions/modules use `snake_case`.
- Tailwind CSS + DaisyUI are the primary styling tools; keep class names close to the component they style.

## Testing Guidelines
- No automated test suite is currently configured. Validate changes with `npm run build` and manual app workflows.
- If you add tests, use `.test.ts(x)` or `.spec.ts(x)` naming and co-locate with the feature or under `src/__tests__`.

## Commit & Pull Request Guidelines
- Commit messages follow conventional prefixes seen in history: `feat:`, `fix:`, `chore:`, `docs:`, `build:`, `release:` (short, imperative; bilingual is acceptable).
- PRs should describe the change scope, link related issues, and include screenshots for UI updates (store in `docs/images` when appropriate).

## Security & Configuration Notes
- Desktop configuration lives in `src-tauri/tauri.conf.json`; avoid committing secrets to the repo.
- Changes affecting local storage or proxy behavior should be called out explicitly in the PR.
