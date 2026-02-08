# Trix UI Monorepo

Trix UI is a registry-driven UI system. This repo contains two main products.
One is a CLI that installs UI components, wrappers, and composites into any project.
The other is a Next.js site that showcases the design system and ships the docs with live previews.

The goal is to make UI delivery fast and consistent by separating component source templates from
installation logic. The CLI reads a registry, copies templates into the target app, and tracks
changes in a lockfile so removals are safe and predictable.

## What You Can Do With This Repo
- Build and publish a registry-driven UI library.
- Install UI assets into projects with a deterministic CLI.
- Generate registry JSON artifacts for external tooling.
- Run the docs and marketing site that demonstrates the components.
- Extend the registry with new components, wrappers, and composites.

## Repository Layout
- `apps/v1`: Next.js App Router site for the public-facing UI, docs, and previews.
- `packages/trix-ui`: The `trix-ui` CLI, registry tooling, and installable templates.
- `packages/TESTING_PLAN.md`: Testing inventory and strategy for packages.
- `__test__`: Local fixture apps and examples.

## Core Concepts

Registry
A registry is a JSON catalog of UI assets. Each entry defines where templates live and where they
should be installed in a user project. It also declares dependencies.

Templates
Templates live in `packages/trix-ui/templates`. They are the source files copied into a project.

Config
`trix-ui.json` is the project config created by `trix-ui init`. It declares install paths and registry
settings, and it is validated by the CLI.

Lockfile
`.ui/lock.json` is the source of truth for what the CLI installed. Removal is safe because only
tracked files are deleted unless `--force` is used.

Docs Data
The docs site is data-driven. Pages are defined in `apps/v1/components/docs/docs-data` and are
validated with strong TypeScript types before rendering.

## High-Level Architecture

CLI Flow (packages/trix-ui)
`CLI -> Config -> Registry -> Dependency analysis -> File copy -> Lockfile update -> Optional npm install`

Docs Flow (apps/v1)
`Docs data -> Rendered pages -> Code blocks + live previews -> Next.js routes`

## Features
- Registry-driven installs for components, wrappers, and composites.
- Safe installs and removals backed by a lockfile.
- Configurable install paths and registry sources.
- Bundled templates for out-of-the-box usage.
- Registry build command that generates JSON artifacts from source files.
- Docs site with typed, data-driven pages and live code previews.
- Next.js App Router structure with marketing and docs routes.

## CLI Overview
The CLI package is `trix-ui` and exposes the `trix-ui` command (with a `ui` alias). It is implemented in
`packages/trix-ui/src` using Commander, prompts, and a structured logger.

Commands (from `packages/trix-ui/src/index.ts`)
- `trix-ui init`: Initialize a project, create config, set up CSS variables, and create a lockfile.
- `trix-ui add <name...>`: Install component templates.
- `trix-ui add-wrapper <name...>`: Install wrapper templates.
- `trix-ui add-composite <name...>`: Install composite templates.
- `trix-ui remove`: Remove installed assets tracked in the lockfile.
- `trix-ui list`: List available registry entries.
- `trix-ui doctor`: Validate config, registry, and required files.
- `trix-ui build`: Build registry items into JSON files for external consumption.

## Registry Format
The default registry lives at `packages/trix-ui/registry/index.json`. It contains
components, wrappers, and composites. Each entry defines template sources and targets.

Example (truncated)
```json
{
  "version": 1,
  "components": [
    {
      "name": "button",
      "files": [
        {
          "source": "components/ui/button.tsx",
          "target": "{{components}}/button.tsx"
        }
      ],
      "dependencies": {
        "npm": ["clsx", "tailwind-merge"]
      }
    }
  ]
}
```

## Project Config
`trix-ui.json` is written by `trix-ui init` and can be customized for paths and registry source.

Example
```json
{
  "registry": { "type": "bundled" },
  "paths": {
    "components": "components/ui",
    "wrappers": "components/wrappers",
    "composites": "components/composites",
    "utils": "lib/utils.ts",
    "styles": "globals.css"
  },
  "barrel": false
}
```

Supported target tokens in registry targets include `{{components}}`,
`{{wrappers}}`, `{{composites}}`, `{{lib}}`, and `{{styles}}`.

## Docs Site (apps/v1)
The docs and marketing site is a Next.js 16 App Router app.
Key traits:
- Data-driven docs pages with strong types and runtime validation in dev.
- Code blocks with syntax highlighting.
- Live previews that execute React snippets in a scoped runtime.
- A component gallery built from the local component implementations in `apps/v1/components`.

Routes
- `/(home)`: marketing and landing content.
- `/docs`: docs index and pages built from `docs-data`.
- `/h`: dedicated hero preview routes.

## Development Setup
Prerequisites
- Node.js 18 or later.
- pnpm (recommended) or npm.

Install dependencies
- `pnpm install`

Run the docs site
- `pnpm --filter=v1 dev`
- `pnpm dev` will run all `dev` tasks through Turbo in parallel.

Run the CLI locally
- `pnpm --filter=trix-ui dev -- init`
- `pnpm --filter=trix-ui dev -- add button`

Build
- `pnpm build`
- `pnpm --filter=trix-ui build`
- `pnpm --filter=v1 build`

## Testing
Automated tests currently live in `packages/trix-ui` and run with Vitest.
See `packages/TESTING_PLAN.md` for full details and coverage expectations.

Run tests for `trix-ui`
- `pnpm --filter=trix-ui test`
- `pnpm --filter=trix-ui test -- --coverage`

## Environment Variables
The docs app expects the following public env vars in local development.
Set them in `.env` based on `.env.example`.
- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_V0_URL`

## Add a New UI Asset
- Add a template under `packages/trix-ui/templates`.
- Add a registry entry in `packages/trix-ui/registry/index.json`.
- Run `trix-ui add <name>` in a target project to verify the install.

## Glossary
- Registry: JSON catalog of installable UI assets.
- Template: Source file copied into a target project.
- Lockfile: `.ui/lock.json` install history used for safe removal.
- Composite: A higher-level layout that depends on other components.

## Status Notes
- This repo is a monorepo managed with pnpm workspaces and Turbo.
- Only `packages/trix-ui` currently includes automated tests.
