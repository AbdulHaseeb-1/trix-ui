import { vi } from "vitest"
import type { Mock } from "vitest"

export const loadConfig: Mock = vi.fn()
export const loadLockfile: Mock = vi.fn()
export const saveLockfile: Mock = vi.fn()
export const loadRegistry: Mock = vi.fn()
export const getRegistryComposites: Mock = vi.fn()
export const getRegistrySections: Mock = vi.fn()
export const getRegistryWrappers: Mock = vi.fn()
export const removeEntries: Mock = vi.fn()

vi.mock("../../lib/config.js", () => ({
  loadConfig
}))

vi.mock("../../lib/lockfile.js", () => ({
  loadLockfile,
  saveLockfile
}))

vi.mock("../../lib/registry.js", () => ({
  loadRegistry,
  getRegistryComposites,
  getRegistrySections,
  getRegistryWrappers
}))

vi.mock("../shared/remove-entries.js", () => ({
  removeEntries
}))
