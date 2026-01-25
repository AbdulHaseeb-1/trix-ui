import path from "node:path"

import { copyFileSafe, writeFileSafe } from "../../lib/fs.js"
import { getTemplatePath } from "../../lib/paths.js"
import type { InitConfig, ProjectInfo } from "./types.js"

export async function copyTemplateFiles(
  cwd: string,
  config: InitConfig,
  projectInfo: ProjectInfo,
  force: boolean
): Promise<void> {
  const ext = projectInfo.typescript ? "ts" : "js"

  await copyFileSafe(
    getTemplatePath(`lib/utils.${ext}`),
    path.resolve(cwd, config.paths.utils),
    force
  )
}

export async function createBarrelFile(
  cwd: string,
  config: InitConfig,
  projectInfo: ProjectInfo
): Promise<void> {
  const ext = projectInfo.typescript ? "ts" : "js"
  const barrelPath = path.resolve(cwd, config.paths.components, `index.${ext}`)
  const content = `// Auto-generated barrel file
// This file exports all components from this directory
`
  await writeFileSafe(barrelPath, content, true)
}
