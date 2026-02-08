import { vi } from "vitest"
import type { Mock } from "vitest"

export const directoryExists: Mock = vi.fn()
export const loadConfig: Mock = vi.fn()
export const loadLockfile: Mock = vi.fn()
export const saveLockfile: Mock = vi.fn()
export const loadRegistry: Mock = vi.fn()
export const getComponentNames: Mock = vi.fn()
export const analyzeDependencies: Mock = vi.fn()
export const ensureProjectFiles: Mock = vi.fn()
export const installComponents: Mock = vi.fn()
export const installNpmDependencies: Mock = vi.fn()
export const updateBarrelFile: Mock = vi.fn()
export const validateComponents: Mock = vi.fn()
export const confirmInstallation: Mock = vi.fn()
export const confirmOverwrite: Mock = vi.fn()
export const confirmDependencyInstallation: Mock = vi.fn()
export const displayInstallationPlan: Mock = vi.fn()
export const displayManualInstallInstructions: Mock = vi.fn()
export const displayResults: Mock = vi.fn()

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
  loadRegistry
}))

vi.mock("../../src/commands/add/registry.js", () => ({
  getComponentNames
}))

vi.mock("../../src/commands/add/analysis.js", () => ({
  analyzeDependencies
}))

vi.mock("../../src/commands/add/project-files.js", () => ({
  ensureProjectFiles
}))

vi.mock("../../src/commands/add/install.js", () => ({
  installComponents,
  installNpmDependencies,
  updateBarrelFile
}))

vi.mock("../../src/commands/add/validation.js", () => ({
  validateComponents
}))

vi.mock("../../src/commands/add/prompts.js", () => ({
  confirmInstallation,
  confirmOverwrite,
  confirmDependencyInstallation
}))

vi.mock("../../src/commands/add/ui.js", () => ({
  displayInstallationPlan,
  displayManualInstallInstructions,
  displayResults
}))
