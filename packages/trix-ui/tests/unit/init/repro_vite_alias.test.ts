import path from "node:path"
import { describe, expect, it } from "vitest"

import { createTempDir, removeDir, writeFile } from "../../helpers/fs.js"
import { setupTypeScriptPaths } from "../../../src/commands/init/tsconfig.js"
import { validateViteAliasSupport } from "../../../src/commands/init/vite.js"
import type { ProjectInfo } from "../../../src/commands/init/types.js"

const projectInfo: ProjectInfo = {
  framework: "vite",
  typescript: true,
  tailwind: true,
  packageManager: "npm",
  srcDir: true,
  appDir: false,
  pagesDir: false,
  hasComponents: false
}

describe("repro vite alias validation", () => {
  it("fails when tsconfig.app.json is missing alias (even if tsconfig.json has it, if not extending)", async () => {
    const cwd = await createTempDir("repro-vite-alias-")
    try {
      await writeFile(path.join(cwd, "tsconfig.json"), JSON.stringify({
        compilerOptions: {
          baseUrl: ".",
          paths: {
            "@/*": ["./src/*"]
          }
        }
      }))

      await writeFile(path.join(cwd, "tsconfig.app.json"), JSON.stringify({
        compilerOptions: {
          baseUrl: ".",
          // Missing paths
        }
      }))

      // Should fail for tsconfig.app.json
      await expect(setupTypeScriptPaths(cwd, projectInfo)).rejects.toThrow(
        "tsconfig.app.json"
      )
    } finally {
      await removeDir(cwd)
    }
  })

  it("fails when vite.config.ts is missing alias", async () => {
    const cwd = await createTempDir("repro-vite-config-")
    try {
      await writeFile(path.join(cwd, "vite.config.ts"), "export default {}")
      
      await expect(validateViteAliasSupport(cwd, projectInfo)).rejects.toThrow(
        "No import alias (@/*) found in your Vite config."
      )
    } finally {
      await removeDir(cwd)
    }
  })
})
