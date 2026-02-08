import path from "node:path"

import { DEFAULT_CONFIG } from "../../lib/config.js"
import type { InitConfig, InitOptions, ProjectInfo } from "./types.js"

/**
 * Build the `trix-ui` init config for the detected project.
 *
 * The returned paths intentionally follow common conventions (`src/` projects,
 * Next.js App/Pages router layouts, TS vs JS utils entry) so the rest of init
 * can write files without guessing.
 */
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

/**
 * Pick the default location for the project's global stylesheet.
 *
 * Next.js uses different conventions depending on router; everything else falls
 * back to `<baseDir>/globals.css`.
 */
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
