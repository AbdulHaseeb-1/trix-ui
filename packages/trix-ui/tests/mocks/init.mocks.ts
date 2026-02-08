import { vi } from "vitest"
import type { Mock } from "vitest"

// Config and filesystem helpers.
export const getConfigPath: Mock = vi.fn()
export const writeConfig: Mock = vi.fn()
export const fileExists: Mock = vi.fn()

// Lockfile helpers.
export const lockfileExists: Mock = vi.fn()
export const saveLockfile: Mock = vi.fn()
export const createEmptyLockfile: Mock = vi.fn()

// Init composition and dependency helpers.
export const createConfig: Mock = vi.fn()
export const checkDependencies: Mock = vi.fn()
export const confirmInstallation: Mock = vi.fn()
export const installDependencies: Mock = vi.fn()

// Project detection and validation.
export const directoryExists: Mock = vi.fn()
export const detectProject: Mock = vi.fn()
export const validateProject: Mock = vi.fn()

// Tailwind/TS setup.
export const setupGlobalStyles: Mock = vi.fn()
export const setupTailwind: Mock = vi.fn()
export const setupTypeScriptPaths: Mock = vi.fn()
export const setupJavaScriptPaths: Mock = vi.fn()
export const ensureGlobalStyleImport: Mock = vi.fn()
export const validateViteAliasSupport: Mock = vi.fn()
export const ensureInitProjectFiles: Mock = vi.fn()

// UI messaging.
export const displayProjectInfo: Mock = vi.fn()
export const displaySuccessMessage: Mock = vi.fn()

// Prompt handling.
export const promptsMock: Mock = vi.fn()

// Wire mocks to modules used by init command.
vi.mock("../../src/lib/config.js", () => ({
  getConfigPath,
  writeConfig
}))

vi.mock("../../src/lib/fs.js", () => ({
  fileExists
}))

vi.mock("../../src/lib/lockfile.js", () => ({
  lockfileExists,
  saveLockfile,
  createEmptyLockfile
}))

vi.mock("../../src/commands/init/config.js", () => ({
  createConfig
}))

vi.mock("../../src/commands/init/dependencies.js", () => ({
  checkDependencies,
  confirmInstallation,
  installDependencies
}))

vi.mock("../../src/commands/init/filesystem.js", () => ({
  directoryExists
}))

vi.mock("../../src/commands/init/project.js", () => ({
  detectProject,
  validateProject
}))

vi.mock("../../src/commands/init/tailwind.js", () => ({
  setupGlobalStyles,
  setupTailwind
}))

vi.mock("../../src/commands/init/tsconfig.js", () => ({
  setupTypeScriptPaths,
  setupJavaScriptPaths
}))

vi.mock("../../src/commands/init/style-imports.js", () => ({
  ensureGlobalStyleImport
}))

vi.mock("../../src/commands/init/vite.js", () => ({
  validateViteAliasSupport
}))

vi.mock("../../src/commands/init/project-files.js", () => ({
  ensureInitProjectFiles
}))

vi.mock("../../src/commands/init/ui.js", () => ({
  displayProjectInfo,
  displaySuccessMessage
}))

vi.mock("prompts", () => ({
  default: promptsMock
}))
