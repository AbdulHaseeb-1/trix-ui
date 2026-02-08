import path from "node:path"

import { copyFileSafe, ensureDir, fileExists, writeFileSafe } from "../../lib/fs.js"
import { getTemplatePath } from "../../lib/paths.js"
import type { InitConfig, InitOptions, ProjectInfo } from "./types.js"

/**
 * Ensure the expected `trix-ui` project structure exists on disk.
 *
 * Init is responsible for creating the directories and baseline files that other
 * commands (notably `ui doctor` and `ui add`) assume are present.
 */
export async function ensureInitProjectFiles(
  cwd: string,
  config: InitConfig,
  projectInfo: ProjectInfo,
  options: InitOptions
): Promise<void> {
  const force = Boolean(options.force)

  const directories = [
    path.resolve(cwd, config.paths.components),
    path.resolve(cwd, config.paths.sections),
    path.resolve(cwd, config.paths.wrappers),
    path.resolve(cwd, config.paths.composites),
  ]

  await Promise.all(directories.map((dir) => ensureDir(dir)))

  const utilsPath = path.resolve(cwd, config.paths.utils)
  if (force || !(await fileExists(utilsPath))) {
    const ext = projectInfo.typescript ? "ts" : "js"
    await copyFileSafe(getTemplatePath(`lib/utils.${ext}`), utilsPath, force)
  }

  if (!config.barrel) {
    return
  }

  const ext = projectInfo.typescript ? "ts" : "js"
  const barrelPath = path.resolve(cwd, config.paths.components, `index.${ext}`)
  if (!force && (await fileExists(barrelPath))) {
    return
  }

  const content = `// Auto-generated barrel file
// This file exports all components from this directory
`
  await writeFileSafe(barrelPath, content, force)
}

