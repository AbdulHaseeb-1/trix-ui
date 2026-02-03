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

vi.mock("../../lib/fs.js", () => ({
  directoryExists
}))

vi.mock("../../lib/config.js", () => ({
  loadConfig
}))

vi.mock("../../lib/lockfile.js", () => ({
  loadLockfile,
  saveLockfile
}))

vi.mock("../../lib/registry.js", () => ({
  loadRegistry,
  getRegistrySections,
  getRegistryWrappers,
  getRegistryComposites
}))

vi.mock("../shared/add-collection.js", () => ({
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

vi.mock("../add/project-files.js", () => ({
  ensureProjectFiles
}))

vi.mock("../add/prompts.js", () => ({
  confirmDependencyInstallation,
  confirmInstallation
}))

vi.mock("../add/ui.js", () => ({
  displayManualInstallInstructions
}))

vi.mock("../add/install.js", () => ({
  installNpmDependencies
}))
