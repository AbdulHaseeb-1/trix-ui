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
export const ensureViteAliasSupport: Mock = vi.fn()
export const ensureInitProjectFiles: Mock = vi.fn()

// UI messaging.
export const displayProjectInfo: Mock = vi.fn()
export const displaySuccessMessage: Mock = vi.fn()

// Prompt handling.
export const promptsMock: Mock = vi.fn()

// Wire mocks to modules used by init command.
vi.mock("../../../lib/config.js", () => ({
  getConfigPath,
  writeConfig
}))

vi.mock("../../../lib/fs.js", () => ({
  fileExists
}))

vi.mock("../../../lib/lockfile.js", () => ({
  lockfileExists,
  saveLockfile,
  createEmptyLockfile
}))

vi.mock("../config.js", () => ({
  createConfig
}))

vi.mock("../dependencies.js", () => ({
  checkDependencies,
  confirmInstallation,
  installDependencies
}))

vi.mock("../filesystem.js", () => ({
  directoryExists
}))

vi.mock("../project.js", () => ({
  detectProject,
  validateProject
}))

vi.mock("../tailwind.js", () => ({
  setupGlobalStyles,
  setupTailwind
}))

vi.mock("../tsconfig.js", () => ({
  setupTypeScriptPaths,
  setupJavaScriptPaths
}))

vi.mock("../style-imports.js", () => ({
  ensureGlobalStyleImport
}))

vi.mock("../vite.js", () => ({
  ensureViteAliasSupport
}))

vi.mock("../project-files.js", () => ({
  ensureInitProjectFiles
}))

vi.mock("../ui.js", () => ({
  displayProjectInfo,
  displaySuccessMessage
}))

vi.mock("prompts", () => ({
  default: promptsMock
}))
