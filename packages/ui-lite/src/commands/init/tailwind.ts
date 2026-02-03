import path from "node:path"

import {
  ensureDir,
  fileExists,
  readFile,
  writeFile,
  writeFileSafe
} from "../../lib/fs.js"
import { BASE_CSS_VARS, TAILWIND_CONTENT_PATHS } from "./constants.js"
import { readPackageJson } from "./package-json.js"
import type { InitConfig, InitOptions, ProjectInfo } from "./types.js"

type ModuleFormat = "module" | "commonjs"

const TAILWIND_CONFIG_FILES = [
  "tailwind.config.ts",
  "tailwind.config.js",
  "tailwind.config.cjs",
  "tailwind.config.mjs"
]

const POSTCSS_CONFIG_FILES = [
  "postcss.config.js",
  "postcss.config.cjs",
  "postcss.config.mjs",
  "postcss.config.ts"
]

export async function setupTailwind(
  cwd: string,
  projectInfo: ProjectInfo,
  options: InitOptions
): Promise<void> {
  const moduleFormat = await resolveModuleFormat(cwd)

  await ensureTailwindConfig(cwd, projectInfo, moduleFormat, options)
  await ensurePostcssConfig(cwd, moduleFormat, options)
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
  await writeFile(stylesPath, finalStyles)
}

async function resolveModuleFormat(cwd: string): Promise<ModuleFormat> {
  try {
    const pkg = await readPackageJson(cwd)
    return pkg.type === "module" ? "module" : "commonjs"
  } catch {
    return "commonjs"
  }
}

async function findExistingConfig(
  cwd: string,
  candidates: string[]
): Promise<string | null> {
  for (const file of candidates) {
    const fullPath = path.join(cwd, file)
    if (await fileExists(fullPath)) {
      return fullPath
    }
  }

  return null
}

async function ensureTailwindConfig(
  cwd: string,
  projectInfo: ProjectInfo,
  moduleFormat: ModuleFormat,
  options: InitOptions
): Promise<void> {
  const existingPath = await findExistingConfig(cwd, TAILWIND_CONFIG_FILES)
  if (existingPath && !options.force) {
    return
  }

  const configPath =
    existingPath ??
    path.join(
      cwd,
      projectInfo.typescript
        ? "tailwind.config.ts"
        : moduleFormat === "module"
          ? "tailwind.config.mjs"
          : "tailwind.config.js"
    )

  const content = buildTailwindConfig(projectInfo, moduleFormat)
  await writeFileSafe(configPath, content, Boolean(options.force))
}

async function ensurePostcssConfig(
  cwd: string,
  moduleFormat: ModuleFormat,
  options: InitOptions
): Promise<void> {
  const existingPath = await findExistingConfig(cwd, POSTCSS_CONFIG_FILES)
  if (existingPath && !options.force) {
    return
  }

  const configPath =
    existingPath ??
    path.join(
      cwd,
      moduleFormat === "module" ? "postcss.config.mjs" : "postcss.config.js"
    )

  const content = buildPostcssConfig(moduleFormat)
  await writeFileSafe(configPath, content, Boolean(options.force))
}

function buildTailwindConfig(
  projectInfo: ProjectInfo,
  moduleFormat: ModuleFormat
): string {
  const contentPaths = TAILWIND_CONTENT_PATHS[projectInfo.framework]
  const contentLiteral = JSON.stringify(contentPaths, null, 2)

  if (projectInfo.typescript) {
    return `import type { Config } from "tailwindcss"\n\nconst config: Config = {\n  content: ${contentLiteral},\n  theme: {\n    extend: {}\n  },\n  plugins: []\n}\n\nexport default config\n`
  }

  const configObject = `{
  content: ${contentLiteral},
  theme: {
    extend: {}
  },
  plugins: []
}`

  if (moduleFormat === "module") {
    return `const config = ${configObject}\n\nexport default config\n`
  }

  return `module.exports = ${configObject}\n`
}

function buildPostcssConfig(moduleFormat: ModuleFormat): string {
  const configObject = `{
  plugins: {
    "@tailwindcss/postcss": {},
  },
}`

  if (moduleFormat === "module") {
    return `const config = ${configObject}\n\nexport default config\n`
  }

  return `module.exports = ${configObject}\n`
}
