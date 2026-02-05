import { beforeEach, describe, expect, it, vi } from "vitest"

import "../../mocks/cli.mocks.js"
import "../../mocks/add.mocks.js"
import {
  analyzeDependencies,
  confirmDependencyInstallation,
  confirmInstallation,
  confirmOverwrite,
  directoryExists,
  ensureProjectFiles,
  getComponentNames,
  installComponents,
  installNpmDependencies,
  loadConfig,
  loadLockfile,
  loadRegistry,
  saveLockfile,
  updateBarrelFile,
  validateComponents
} from "../../mocks/add.mocks.js"
import type { Command } from "commander"

let addCommand: Command

describe("add command", () => {
  beforeEach(async () => {
    vi.resetModules()
    vi.resetAllMocks()
    vi.spyOn(process, "exit").mockImplementation(() => undefined as never)
    const mod = await import("../../../src/commands/add.js")
    addCommand = mod.addCommand
  })

  it("exits if directory does not exist", async () => {
    directoryExists.mockResolvedValue(false)

    await addCommand.parseAsync(["node", "cli", "button"])

    expect(process.exit).toHaveBeenCalledWith(1)
  })

  it("exits if component does not exist", async () => {
    directoryExists.mockResolvedValue(true)
    loadConfig.mockResolvedValue({ barrel: false })
    loadRegistry.mockResolvedValue({})
    loadLockfile.mockResolvedValue({ components: {} })
    validateComponents.mockReturnValue({
      valid: [],
      invalid: ["button"],
      suggestions: []
    })

    await addCommand.parseAsync(["node", "cli", "button"])

    expect(process.exit).toHaveBeenCalledWith(1)
  })

  it("installs a valid component successfully", async () => {
    directoryExists.mockResolvedValue(true)
    loadConfig.mockResolvedValue({ barrel: false })
    loadRegistry.mockResolvedValue({})
    loadLockfile.mockResolvedValue({ components: {} })
    validateComponents.mockReturnValue({
      valid: ["button"],
      invalid: [],
      suggestions: []
    })
    analyzeDependencies.mockReturnValue({
      components: ["button"],
      dependencies: new Set(),
      npmDependencies: new Set(),
      conflicts: [],
      totalToInstall: 1,
      missingDependencies: []
    })
    ensureProjectFiles.mockResolvedValue(undefined)
    installComponents.mockResolvedValue({
      installed: ["button"],
      failed: [],
      npmDependencies: new Set(),
      conflicts: []
    })
    saveLockfile.mockResolvedValue(undefined)

    await addCommand.parseAsync(["node", "cli", "button", "--yes"])

    expect(installComponents).toHaveBeenCalled()
    expect(process.exit).not.toHaveBeenCalledWith(1)
  })

  it("installs all components when 'all' is used", async () => {
    directoryExists.mockResolvedValue(true)
    loadConfig.mockResolvedValue({ barrel: false })
    loadRegistry.mockResolvedValue({})
    loadLockfile.mockResolvedValue({ components: {} })
    getComponentNames.mockReturnValue(["button", "card"])
    validateComponents.mockReturnValue({
      valid: ["button", "card"],
      invalid: [],
      suggestions: []
    })
    analyzeDependencies.mockReturnValue({
      components: ["button", "card"],
      dependencies: new Set(),
      npmDependencies: new Set(),
      conflicts: [],
      totalToInstall: 2,
      missingDependencies: []
    })
    ensureProjectFiles.mockResolvedValue(undefined)
    installComponents.mockResolvedValue({
      installed: ["button", "card"],
      failed: [],
      npmDependencies: new Set(),
      conflicts: []
    })
    saveLockfile.mockResolvedValue(undefined)

    await addCommand.parseAsync(["node", "cli", "all", "--yes"])

    expect(installComponents).toHaveBeenCalled()
  })

  it("updates barrel file when enabled", async () => {
    directoryExists.mockResolvedValue(true)
    loadConfig.mockResolvedValue({ barrel: true })
    loadRegistry.mockResolvedValue({})
    loadLockfile.mockResolvedValue({ components: {} })
    validateComponents.mockReturnValue({
      valid: ["button"],
      invalid: [],
      suggestions: []
    })
    analyzeDependencies.mockReturnValue({
      components: ["button"],
      dependencies: new Set(),
      npmDependencies: new Set(),
      conflicts: [],
      totalToInstall: 1,
      missingDependencies: []
    })
    ensureProjectFiles.mockResolvedValue(undefined)
    installComponents.mockResolvedValue({
      installed: ["button"],
      failed: [],
      npmDependencies: new Set(),
      conflicts: []
    })
    saveLockfile.mockResolvedValue(undefined)

    await addCommand.parseAsync(["node", "cli", "button", "--yes"])

    expect(updateBarrelFile).toHaveBeenCalled()
  })

  it("installs npm dependencies when present", async () => {
    directoryExists.mockResolvedValue(true)
    loadConfig.mockResolvedValue({ barrel: false })
    loadRegistry.mockResolvedValue({})
    loadLockfile.mockResolvedValue({ components: {} })
    validateComponents.mockReturnValue({
      valid: ["button"],
      invalid: [],
      suggestions: []
    })
    analyzeDependencies.mockReturnValue({
      components: ["button"],
      dependencies: new Set(),
      npmDependencies: new Set(),
      conflicts: [],
      totalToInstall: 1,
      missingDependencies: []
    })
    ensureProjectFiles.mockResolvedValue(undefined)
    installComponents.mockResolvedValue({
      installed: ["button"],
      failed: [],
      npmDependencies: new Set(["clsx"]),
      conflicts: []
    })
    saveLockfile.mockResolvedValue(undefined)
    confirmDependencyInstallation.mockResolvedValue(true)
    installNpmDependencies.mockResolvedValue(undefined)

    await addCommand.parseAsync(["node", "cli", "button", "--yes"])

    expect(installNpmDependencies).toHaveBeenCalled()
  })

  it("exits when registry dependencies are missing", async () => {
    directoryExists.mockResolvedValue(true)
    loadConfig.mockResolvedValue({ barrel: false })
    loadRegistry.mockResolvedValue({})
    loadLockfile.mockResolvedValue({ components: {} })
    validateComponents.mockReturnValue({
      valid: ["button"],
      invalid: [],
      suggestions: []
    })
    analyzeDependencies.mockReturnValue({
      components: ["button"],
      dependencies: new Set(),
      npmDependencies: new Set(),
      conflicts: [],
      totalToInstall: 1,
      missingDependencies: ["badge"]
    })

    await addCommand.parseAsync(["node", "cli", "button"])

    expect(process.exit).toHaveBeenCalledWith(1)
    expect(installComponents).not.toHaveBeenCalled()
  })

  it("cancels when overwrite is declined on conflicts", async () => {
    directoryExists.mockResolvedValue(true)
    loadConfig.mockResolvedValue({ barrel: false })
    loadRegistry.mockResolvedValue({})
    loadLockfile.mockResolvedValue({ components: { button: {} } })
    validateComponents.mockReturnValue({
      valid: ["button"],
      invalid: [],
      suggestions: []
    })
    analyzeDependencies.mockReturnValue({
      components: ["button"],
      dependencies: new Set(),
      npmDependencies: new Set(),
      conflicts: ["button"],
      totalToInstall: 0,
      missingDependencies: []
    })
    confirmOverwrite.mockResolvedValue(false)

    await addCommand.parseAsync(["node", "cli", "button"])

    expect(process.exit).toHaveBeenCalledWith(0)
    expect(installComponents).not.toHaveBeenCalled()
  })

  it("skips npm install when --skip-deps is used", async () => {
    directoryExists.mockResolvedValue(true)
    loadConfig.mockResolvedValue({ barrel: false })
    loadRegistry.mockResolvedValue({})
    loadLockfile.mockResolvedValue({ components: {} })
    validateComponents.mockReturnValue({
      valid: ["button"],
      invalid: [],
      suggestions: []
    })
    analyzeDependencies.mockReturnValue({
      components: ["button"],
      dependencies: new Set(),
      npmDependencies: new Set(),
      conflicts: [],
      totalToInstall: 1,
      missingDependencies: []
    })
    ensureProjectFiles.mockResolvedValue(undefined)
    installComponents.mockResolvedValue({
      installed: ["button"],
      failed: [],
      npmDependencies: new Set(["clsx"]),
      conflicts: []
    })
    saveLockfile.mockResolvedValue(undefined)

    await addCommand.parseAsync(["node", "cli", "button", "--yes", "--skip-deps"])

    expect(confirmDependencyInstallation).not.toHaveBeenCalled()
    expect(installNpmDependencies).not.toHaveBeenCalled()
  })

  it("exits when installation fails", async () => {
    directoryExists.mockResolvedValue(true)
    loadConfig.mockResolvedValue({ barrel: false })
    loadRegistry.mockResolvedValue({})
    loadLockfile.mockResolvedValue({ components: {} })
    validateComponents.mockReturnValue({
      valid: ["button"],
      invalid: [],
      suggestions: []
    })
    analyzeDependencies.mockReturnValue({
      components: ["button"],
      dependencies: new Set(),
      npmDependencies: new Set(),
      conflicts: [],
      totalToInstall: 1,
      missingDependencies: []
    })
    ensureProjectFiles.mockResolvedValue(undefined)
    installComponents.mockResolvedValue({
      installed: [],
      failed: ["button"],
      npmDependencies: new Set(),
      conflicts: []
    })
    saveLockfile.mockResolvedValue(undefined)
    confirmInstallation.mockResolvedValue(true)

    await addCommand.parseAsync(["node", "cli", "button", "--yes"])

    expect(process.exit).toHaveBeenCalledWith(1)
  })
})
