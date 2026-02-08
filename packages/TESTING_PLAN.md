# Testing in packages/*

## Scope
This document reflects the testing that exists today for packages under `packages/*`.
Current inventory: `packages/trix-ui` only.

## Package Summary
- `packages/trix-ui`: CLI tooling and registry/template operations. Test framework: Vitest (Node). Test location: `packages/trix-ui/src/**/__tests__/**/*.test.ts`.

## Tooling and Configuration
- Test runner: Vitest (`packages/trix-ui/package.json` script `test`).
- Vitest config: `packages/trix-ui/vitest.config.ts`.
- Environment: `node`.
- Globals enabled: `describe`, `it`, `expect`.
- Mocks reset/cleared between tests.
- Coverage config: provider `v8`, reporters `text` + `lcov`, thresholds 80%.
- Coverage enforcement: run with `--coverage` or enable coverage explicitly.

## Test Types Observed
- Unit tests: command-level tests with mocks and library tests. Examples: `packages/trix-ui/src/commands/add/__tests__/add.test.ts`, `packages/trix-ui/src/commands/__tests__/remove.test.ts`, `packages/trix-ui/src/lib/__tests__/config.test.ts`.
- Integration tests (filesystem-backed): temp directories and CLI command flows. Examples: `packages/trix-ui/src/__tests__/integration/commands.integration.test.ts`, `packages/trix-ui/src/commands/init/__tests__/tailwind.test.ts`.
- Contract tests: registry entries map to templates and resolve to safe target paths. Example: `packages/trix-ui/src/__tests__/contracts/registry.test.ts`.
- End-to-end CLI tests: spawns the CLI via `execa`. Example: `packages/trix-ui/src/__tests__/e2e/cli.test.ts`.

## How to Run
- From repo root, trix-ui only: `pnpm --filter=trix-ui test`.
- From repo root with coverage: `pnpm --filter=trix-ui test -- --coverage`.
- From package directory: `pnpm -C packages/trix-ui test`.
- From package directory with coverage: `pnpm -C packages/trix-ui test -- --coverage`.

## Notes and Gaps
- Only `packages/trix-ui` currently contains automated tests.
- `vitest.workspace.ts` references `./packages/tests/vitest.config.ts`, but no such package exists. This does not affect running tests directly in `packages/trix-ui`, but it may be a stale workspace entry.

## Architecture Snapshot (trix-ui)
- CLI entrypoint: `packages/trix-ui/src/index.ts`.
- Commands: add, add-section, add-wrapper, add-composite, init, remove, list, doctor.
- Core libraries: config, registry, lockfile, paths, install, fs utilities.
- Assets: `packages/trix-ui/registry` and `packages/trix-ui/templates`.

## Data Flow (happy path)
`CLI -> Command -> Config + Registry + Lockfile -> Dependency analysis -> File operations -> Lockfile update -> (Optional) package manager install`

## Failure Points Covered by Tests
- Missing or invalid config/registry data.
- Path resolution and safe target mapping.
- File writes for init/add/remove operations.
- CLI execution in a real process for a basic `add` flow.
