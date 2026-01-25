import path from "node:path"

import { ensureDir, fileExists, readFile, writeFileSafe } from "../../lib/fs.js"
import { BASE_CSS_VARS } from "./constants.js"
import type { InitConfig, InitOptions, ProjectInfo } from "./types.js"

export async function setupTailwind(
  cwd: string,
  projectInfo: ProjectInfo,
  options: InitOptions
): Promise<void> {
  const ext = projectInfo.typescript ? "ts" : "js"

  // const contentPaths = TAILWIND_CONTENT_PATHS[projectInfo.framework]
  const postcssPath = path.join(cwd, "postcss.config.js")
  const postcssConfig = `const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
`
  await writeFileSafe(postcssPath, postcssConfig, Boolean(options.force))
}

export async function setupGlobalStyles(
  cwd: string,
  config: InitConfig,
  options: InitOptions
): Promise<void> {
  const stylesPath = path.resolve(cwd, config.paths.styles)
  const existingStyles = (await fileExists(stylesPath))
    ? await readFile(stylesPath)
    : ""

  const hasVars =
    existingStyles.includes("--background") ||
    existingStyles.includes("--foreground")

  let finalStyles = BASE_CSS_VARS

  if (existingStyles && !hasVars) {
    finalStyles = `${BASE_CSS_VARS}\n\n/* Existing styles */\n${existingStyles}`
  } else if (hasVars && !options.force) {
    return
  }

  await ensureDir(path.dirname(stylesPath))
  await writeFileSafe(stylesPath, finalStyles, Boolean(options.force))
}
