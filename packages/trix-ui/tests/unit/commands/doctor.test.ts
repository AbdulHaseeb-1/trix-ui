import { beforeEach, describe, expect, it, vi } from "vitest"

import "../../mocks/cli.mocks.js"
import "../../mocks/doctor.mocks.js"
import {
  fileExists,
  getConfigPath,
  loadConfig,
  loadRegistry,
  lockfileExists
} from "../../mocks/doctor.mocks.js"
import type { Command } from "commander"

let doctorCommand: Command

const baseConfig = {
  framework: "react",
  paths: {
    components: "components/ui",
    sections: "components/sections",
    wrappers: "components/wrappers",
    composites: "components/composites",
    utils: "lib/utils.ts",
    styles: "globals.css"
  }
}

describe("doctor command", () => {
  beforeEach(async () => {
    vi.resetModules()
    vi.resetAllMocks()
    vi.spyOn(process, "exit").mockImplementation(() => undefined as never)
    const mod = await import("../../../src/commands/doctor.js")
    doctorCommand = mod.doctorCommand
  })

  it("reports issues when config is missing", async () => {
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => undefined)
    getConfigPath.mockReturnValue("C:\\project\\trix-ui.json")
    fileExists.mockImplementation(async (path: string) =>
      path !== "C:\\project\\trix-ui.json"
    )
    loadConfig.mockRejectedValue(new Error("Config file not found"))
    lockfileExists.mockResolvedValue(false)

    await doctorCommand.parseAsync(["node", "cli", "--cwd", "C:\\project"])

    expect(process.exit).toHaveBeenCalledWith(1)
    logSpy.mockRestore()
  })

  it("passes when all checks succeed", async () => {
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => undefined)
    getConfigPath.mockReturnValue("C:\\project\\trix-ui.json")
    fileExists.mockResolvedValue(true)
    loadConfig.mockResolvedValue(baseConfig)
    loadRegistry.mockResolvedValue({})
    lockfileExists.mockResolvedValue(true)

    await doctorCommand.parseAsync(["node", "cli", "--cwd", "C:\\project"])

    expect(process.exit).not.toHaveBeenCalledWith(1)
    expect(logSpy).toHaveBeenCalledWith("All checks passed.")
    logSpy.mockRestore()
  })

  it("reports registry load failures", async () => {
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => undefined)
    getConfigPath.mockReturnValue("C:\\project\\trix-ui.json")
    fileExists.mockResolvedValue(true)
    loadConfig.mockResolvedValue(baseConfig)
    loadRegistry.mockRejectedValue(new Error("Registry load failed"))
    lockfileExists.mockResolvedValue(true)

    await doctorCommand.parseAsync(["node", "cli", "--cwd", "C:\\project"])

    expect(process.exit).toHaveBeenCalledWith(1)
    logSpy.mockRestore()
  })

  it("reports missing project files", async () => {
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => undefined)
    getConfigPath.mockReturnValue("C:\\project\\trix-ui.json")
    loadConfig.mockResolvedValue(baseConfig)
    loadRegistry.mockResolvedValue({})
    lockfileExists.mockResolvedValue(true)
    fileExists.mockImplementation(async (path: string) => {
      if (path === "C:\\project\\trix-ui.json") {
        return true
      }
      if (path.includes("components")) {
        return false
      }
      if (path.includes("globals.css")) {
        return false
      }
      return true
    })

    await doctorCommand.parseAsync(["node", "cli", "--cwd", "C:\\project"])

    expect(process.exit).toHaveBeenCalledWith(1)
    logSpy.mockRestore()
  })

  it("uses src/index.css for vite projects", async () => {
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => undefined)
    getConfigPath.mockReturnValue("C:\\project\\trix-ui.json")
    loadConfig.mockResolvedValue({
      ...baseConfig,
      framework: "vite",
      paths: {
        ...baseConfig.paths,
        styles: "src/globals.css"
      }
    })
    loadRegistry.mockResolvedValue({})
    lockfileExists.mockResolvedValue(true)
    fileExists.mockImplementation(async (path: string) => {
      if (path === "C:\\project\\trix-ui.json") {
        return true
      }
      if (path.includes("src\\index.css")) {
        return false
      }
      return true
    })

    await doctorCommand.parseAsync(["node", "cli", "--cwd", "C:\\project"])

    expect(process.exit).toHaveBeenCalledWith(1)
    expect(logSpy).toHaveBeenCalledWith("- Missing styles file: C:\\project\\src\\index.css")
    logSpy.mockRestore()
  })
})
