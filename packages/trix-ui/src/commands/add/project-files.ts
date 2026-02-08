import path from "node:path"

import { copyFileSafe, fileExists } from "../../lib/fs.js"
import { resolveTemplatePath } from "../../lib/paths.js"
import { resolveRegistrySource } from "../../lib/registry.js"
import type { AddConfig } from "./types.js"
import { inferScriptExtension } from "./config.js"

export async function ensureProjectFiles(
  cwd: string,
  config: AddConfig
): Promise<void> {
  const { templatesPath } = resolveRegistrySource(config, cwd)
  const utilsPath = path.resolve(cwd, config.paths.utils)
  if (!(await fileExists(utilsPath))) {
    const ext = inferScriptExtension(config)
    await copyFileSafe(
      resolveTemplatePath(`lib/utils.${ext}`, templatesPath),
      utilsPath,
      true
    )
  }

  const stylesPath = path.resolve(cwd, config.paths.styles)
  if (!(await fileExists(stylesPath))) {
    await copyFileSafe(
      resolveTemplatePath("styles/globals.css", templatesPath),
      stylesPath,
      true
    )
  }
}
