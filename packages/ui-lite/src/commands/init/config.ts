import path from "node:path"

import { DEFAULT_CONFIG } from "../../lib/config.js"
import type { InitConfig, InitOptions, ProjectInfo } from "./types.js"

export function createConfig(
  projectInfo: ProjectInfo,
  options: InitOptions
): InitConfig {
  const baseDir = projectInfo.srcDir ? "src" : "."
  const ext = projectInfo.typescript ? "ts" : "js"
  const stylesPath = resolveStylesPath(projectInfo, baseDir)

  return {
    ...DEFAULT_CONFIG,
    barrel: Boolean(options.barrel),
    typescript: projectInfo.typescript,
    framework: projectInfo.framework,
    paths: {
      components: path.join(baseDir, "components/ui"),
      sections: path.join(baseDir, "components/sections"),
      wrappers: path.join(baseDir, "components/wrappers"),
      composites: path.join(baseDir, "components/composites"),
      utils: path.join(baseDir, "lib", `utils.${ext}`),
      styles: stylesPath
    }
  }
}

function resolveStylesPath(
  projectInfo: ProjectInfo,
  baseDir: string
): string {
  if (projectInfo.framework === "next") {
    if (projectInfo.appDir) {
      return path.join(baseDir, "app", "globals.css")
    }

    if (projectInfo.pagesDir) {
      return path.join(baseDir, "styles", "globals.css")
    }
  }

  return path.join(baseDir, "globals.css")
}
