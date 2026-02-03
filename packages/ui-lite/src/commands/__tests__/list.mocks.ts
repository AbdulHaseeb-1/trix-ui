import { vi } from "vitest"
import type { Mock } from "vitest"

export const loadBundledRegistry: Mock = vi.fn()
export const loadRegistry: Mock = vi.fn()
export const getRegistrySections: Mock = vi.fn()
export const getRegistryWrappers: Mock = vi.fn()
export const getRegistryComposites: Mock = vi.fn()
export const configExists: Mock = vi.fn()
export const loadConfig: Mock = vi.fn()

vi.mock("../../lib/registry.js", () => ({
  loadRegistry,
  loadBundledRegistry,
  getRegistrySections,
  getRegistryWrappers,
  getRegistryComposites
}))

vi.mock("../../lib/config.js", () => ({
  configExists,
  loadConfig
}))
