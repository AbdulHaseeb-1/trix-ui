import { vi } from "vitest"
import type { Mock } from "vitest"

export const loadConfig: Mock = vi.fn()
export const getConfigPath: Mock = vi.fn()
export const fileExists: Mock = vi.fn()
export const lockfileExists: Mock = vi.fn()
export const loadRegistry: Mock = vi.fn()

vi.mock("../../src/lib/config.js", () => ({
  loadConfig,
  getConfigPath
}))

vi.mock("../../src/lib/fs.js", () => ({
  fileExists
}))

vi.mock("../../src/lib/lockfile.js", () => ({
  lockfileExists
}))

vi.mock("../../src/lib/registry.js", () => ({
  loadRegistry
}))
