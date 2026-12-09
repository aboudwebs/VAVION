# VAVION DEVELOPMENT

React 19 + Vite + TypeScript + Tailwind CSS v4 website.

## Project structure

- `src/main.tsx` — React entry point; imports the application and global stylesheet.
- `src/App.tsx` — Main website UI and content.
- `src/index.css` — Global styles, responsive layout, and animations.
- `index.html` — HTML document metadata, favicon, and app mount point.
- `public/assets/` — Static images used by the website.
- `vite.config.ts` — Vite, React, Tailwind, and source alias configuration.
- `package.json` and `pnpm-lock.yaml` — Dependencies and package scripts.
- `tsconfig.json` — TypeScript configuration.

## Commands

- `pnpm dev` — Start the development server.
- `pnpm build` — Create the production build.
- `pnpm preview` — Preview the production build.
- `pnpm format` — Format supported source files with oxfmt.

## Development guidelines

- Preserve the existing visual identity and responsive behavior.
- Before removing an asset or style, verify that it is not referenced by the application.
- Keep dependencies and the lockfile in sync when changing packages.
- Run `pnpm build` after code or configuration changes.
- Do not reintroduce Figma Make scaffolding or removed 3D hero implementation.
