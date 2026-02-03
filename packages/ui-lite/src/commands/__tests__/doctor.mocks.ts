import { vi } from "vitest"
import type { Mock } from "vitest"

export const loadConfig: Mock = vi.fn()
export const getConfigPath: Mock = vi.fn()
export const fileExists: Mock = vi.fn()
export const lockfileExists: Mock = vi.fn()
export const loadRegistry: Mock = vi.fn()

vi.mock("../../lib/config.js", () => ({
  loadConfig,
  getConfigPath
}))

vi.mock("../../lib/fs.js", () => ({
  fileExists
}))

vi.mock("../../lib/lockfile.js", () => ({
  lockfileExists
}))

vi.mock("../../lib/registry.js", () => ({
  loadRegistry
}))
