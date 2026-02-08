import { vi } from "vitest"
import type { Mock } from "vitest"

export const directoryExists: Mock = vi.fn()
export const loadConfig: Mock = vi.fn()
export const loadRegistry: Mock = vi.fn()
export const loadLockfile: Mock = vi.fn()
export const saveLockfile: Mock = vi.fn()
export const getRegistrySections: Mock = vi.fn()
export const getRegistryWrappers: Mock = vi.fn()
export const getRegistryComposites: Mock = vi.fn()

export const analyzeEntryDependencies: Mock = vi.fn()
export const confirmOverwrite: Mock = vi.fn()
export const createEmptyResult: Mock = vi.fn()
export const displayInstallationPlan: Mock = vi.fn()
export const displayResults: Mock = vi.fn()
export const getEntryNames: Mock = vi.fn()
export const installEntries: Mock = vi.fn()
export const normalizeEntryNames: Mock = vi.fn()
export const validateEntries: Mock = vi.fn()

export const ensureProjectFiles: Mock = vi.fn()
export const confirmDependencyInstallation: Mock = vi.fn()
export const confirmInstallation: Mock = vi.fn()
export const displayManualInstallInstructions: Mock = vi.fn()
export const installNpmDependencies: Mock = vi.fn()

vi.mock("../../src/lib/fs.js", () => ({
  directoryExists
}))

vi.mock("../../src/lib/config.js", () => ({
  loadConfig
}))

vi.mock("../../src/lib/lockfile.js", () => ({
  loadLockfile,
  saveLockfile
}))

vi.mock("../../src/lib/registry.js", () => ({
  loadRegistry,
  getRegistrySections,
  getRegistryWrappers,
  getRegistryComposites
}))

vi.mock("../../src/commands/shared/add-collection.js", () => ({
  analyzeEntryDependencies,
  confirmOverwrite,
  createEmptyResult,
  displayInstallationPlan,
  displayResults,
  getEntryNames,
  installEntries,
  normalizeEntryNames,
  validateEntries
}))

vi.mock("../../src/commands/add/project-files.js", () => ({
  ensureProjectFiles
}))

vi.mock("../../src/commands/add/prompts.js", () => ({
  confirmDependencyInstallation,
  confirmInstallation
}))

vi.mock("../../src/commands/add/ui.js", () => ({
  displayManualInstallInstructions
}))

vi.mock("../../src/commands/add/install.js", () => ({
  installNpmDependencies
}))
