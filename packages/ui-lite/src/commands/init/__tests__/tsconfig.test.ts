import fs from "node:fs/promises"
import path from "node:path"
import { describe, expect, it } from "vitest"

import {
  createTempDir,
  removeDir,
  writeFile
} from "../../../__tests__/helpers/fs.js"
import { setupTypeScriptPaths } from "../tsconfig.js"
import type { ProjectInfo } from "../types.js"

describe("tsconfig setup", () => {
  it("preserves comments and adds alias path", async () => {
    const cwd = await createTempDir("trix-ui-tsconfig-")
    try {
      const tsconfigPath = path.join(cwd, "tsconfig.json")
      await writeFile(
        tsconfigPath,
        `{
  // comment
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      // trailing comment
    },
  },
}`
      )

      const projectInfo: ProjectInfo = {
        framework: "react",
        typescript: true,
        tailwind: true,
        packageManager: "npm",
        srcDir: false,
        appDir: false,
        pagesDir: false,
        hasComponents: false
      }

      await setupTypeScriptPaths(cwd, projectInfo)

      const content = await fs.readFile(tsconfigPath, "utf-8")
      expect(content).toContain("// comment")
      expect(content).toContain('"@/*"')
    } finally {
      await removeDir(cwd)
    }
  })
})
