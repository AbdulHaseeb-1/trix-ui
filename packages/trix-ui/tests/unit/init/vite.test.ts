import path from "node:path"
import { describe, expect, it } from "vitest"

import { createTempDir, removeDir, writeFile } from "../../helpers/fs.js"
import { validateViteAliasSupport } from "../../../src/commands/init/vite.js"
import type { ProjectInfo } from "../../../src/commands/init/types.js"

const viteProjectInfo: ProjectInfo = {
  framework: "vite",
  typescript: true,
  tailwind: true,
  packageManager: "npm",
  srcDir: true,
  appDir: false,
  pagesDir: false,
  hasComponents: false
}

describe("vite alias validation", () => {
  it("throws with guidance when Vite config is missing", async () => {
    const cwd = await createTempDir("trix-ui-vite-")
    try {
      await expect(validateViteAliasSupport(cwd, viteProjectInfo)).rejects.toThrow(
        "https://trix-ui.com/docs/installation/vite"
      )
    } finally {
      await removeDir(cwd)
    }
  })

  it("throws when Vite config exists but @ alias is missing", async () => {
    const cwd = await createTempDir("trix-ui-vite-")
    try {
      await writeFile(path.join(cwd, "vite.config.ts"), "export default {}")

      await expect(validateViteAliasSupport(cwd, viteProjectInfo)).rejects.toThrow(
        "No import alias (@/*) found in your Vite config."
      )
    } finally {
      await removeDir(cwd)
    }
  })

  it("passes when Vite config defines an @ alias", async () => {
    const cwd = await createTempDir("trix-ui-vite-")
    try {
      await writeFile(
        path.join(cwd, "vite.config.ts"),
        `export default {
  resolve: {
    alias: {
      "@": "/src"
    }
  }
}`
      )

      await expect(
        validateViteAliasSupport(cwd, viteProjectInfo)
      ).resolves.toBeUndefined()
    } finally {
      await removeDir(cwd)
    }
  })

  it("passes when Vite config enables vite-tsconfig-paths", async () => {
    const cwd = await createTempDir("trix-ui-vite-")
    try {
      await writeFile(
        path.join(cwd, "vite.config.ts"),
        `import tsconfigPaths from "vite-tsconfig-paths"

export default {
  plugins: [tsconfigPaths()]
}`
      )

      await expect(
        validateViteAliasSupport(cwd, viteProjectInfo)
      ).resolves.toBeUndefined()
    } finally {
      await removeDir(cwd)
    }
  })
})
