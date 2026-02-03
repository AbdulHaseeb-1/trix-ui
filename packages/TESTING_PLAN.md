# Testing in packages/*

## Scope
This document reflects the testing that exists today for packages under `packages/*`.
Current inventory: `packages/ui-lite` only.

## Package Summary
- `packages/ui-lite`: CLI tooling and registry/template operations. Test framework: Vitest (Node). Test location: `packages/ui-lite/src/**/__tests__/**/*.test.ts`.

## Tooling and Configuration
- Test runner: Vitest (`packages/ui-lite/package.json` script `test`).
- Vitest config: `packages/ui-lite/vitest.config.ts`.
- Environment: `node`.
- Globals enabled: `describe`, `it`, `expect`.
- Mocks reset/cleared between tests.
- Coverage config: provider `v8`, reporters `text` + `lcov`, thresholds 80%.
- Coverage enforcement: run with `--coverage` or enable coverage explicitly.

## Test Types Observed
- Unit tests: command-level tests with mocks and library tests. Examples: `packages/ui-lite/src/commands/add/__tests__/add.test.ts`, `packages/ui-lite/src/commands/__tests__/remove.test.ts`, `packages/ui-lite/src/lib/__tests__/config.test.ts`.
- Integration tests (filesystem-backed): temp directories and CLI command flows. Examples: `packages/ui-lite/src/__tests__/integration/commands.integration.test.ts`, `packages/ui-lite/src/commands/init/__tests__/tailwind.test.ts`.
- Contract tests: registry entries map to templates and resolve to safe target paths. Example: `packages/ui-lite/src/__tests__/contracts/registry.test.ts`.
- End-to-end CLI tests: spawns the CLI via `execa`. Example: `packages/ui-lite/src/__tests__/e2e/cli.test.ts`.

## How to Run
- From repo root, ui-lite only: `pnpm --filter=trix-ui test`.
- From repo root with coverage: `pnpm --filter=trix-ui test -- --coverage`.
- From package directory: `pnpm -C packages/ui-lite test`.
- From package directory with coverage: `pnpm -C packages/ui-lite test -- --coverage`.

## Notes and Gaps
- Only `packages/ui-lite` currently contains automated tests.
- `vitest.workspace.ts` references `./packages/tests/vitest.config.ts`, but no such package exists. This does not affect running tests directly in `packages/ui-lite`, but it may be a stale workspace entry.

## Architecture Snapshot (ui-lite)
- CLI entrypoint: `packages/ui-lite/src/index.ts`.
- Commands: add, add-section, add-wrapper, add-composite, init, remove, list, doctor.
- Core libraries: config, registry, lockfile, paths, install, fs utilities.
- Assets: `packages/ui-lite/registry` and `packages/ui-lite/templates`.

## Data Flow (happy path)
`CLI -> Command -> Config + Registry + Lockfile -> Dependency analysis -> File operations -> Lockfile update -> (Optional) package manager install`

## Failure Points Covered by Tests
- Missing or invalid config/registry data.
- Path resolution and safe target mapping.
- File writes for init/add/remove operations.
- CLI execution in a real process for a basic `add` flow.
