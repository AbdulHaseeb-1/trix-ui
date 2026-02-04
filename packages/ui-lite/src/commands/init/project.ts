import path from "node:path"
import { detect } from "@antfu/ni"

import { fileExists } from "../../lib/fs.js"
import { directoryExists } from "./filesystem.js"
import { collectDependencies, readPackageJson } from "./package-json.js"
import type { PackageManager, ProjectInfo, ValidationResult } from "./types.js"

/**
 * Infer the project's shape (framework, TS, Tailwind, common directories) from `cwd`.
 *
 * The result drives init decisions like which config templates to write and where
 * to place `globals.css`.
 */
export async function detectProject(cwd: string): Promise<ProjectInfo> {
  const [
    hasPackageJson,
    nextConfigs,
    viteConfigs,
    hasTsConfig,
    postCssConfigs,
    hasSrcDir,
    hasAppDir,
    hasPagesDir,
    hasSrcAppDir,
    hasSrcPagesDir,
    componentsDirs,
  ] = await Promise.all([
    fileExists(path.join(cwd, "package.json")),

    Promise.all([
      fileExists(path.join(cwd, "next.config.js")),
      fileExists(path.join(cwd, "next.config.mjs")),
      fileExists(path.join(cwd, "next.config.ts")),
    ]),

    Promise.all([
      fileExists(path.join(cwd, "vite.config.js")),
      fileExists(path.join(cwd, "vite.config.ts")),
    ]),

    fileExists(path.join(cwd, "tsconfig.json")),

    Promise.all([
      fileExists(path.join(cwd, "postcss.config.js")),
      fileExists(path.join(cwd, "postcss.config.mjs")),
      fileExists(path.join(cwd, "postcss.config.ts")),
    ]),

    directoryExists(path.join(cwd, "src")),
    directoryExists(path.join(cwd, "app")),
    directoryExists(path.join(cwd, "pages")),
    directoryExists(path.join(cwd, "src", "app")),
    directoryExists(path.join(cwd, "src", "pages")),

    Promise.all([
      directoryExists(path.join(cwd, "components")),
      directoryExists(path.join(cwd, "src/components")),
    ]),
  ])

  if (!hasPackageJson) {
    throw new Error(
      "No package.json found. Please run this command in a valid project directory."
    )
  }

  const hasNextConfig = nextConfigs.some(Boolean)
  const hasViteConfig = viteConfigs.some(Boolean)
  // const hasPostCssConfig = postCssConfigs.some(Boolean)
  const [hasRootComponentsDir, hasSrcComponentsDir] = componentsDirs
  const hasComponentsDir = hasRootComponentsDir || hasSrcComponentsDir

  const packageJson = await readPackageJson(cwd)
  const dependencies = collectDependencies(packageJson)

  let framework: ProjectInfo["framework"] = "unknown"

  if (dependencies.next || hasNextConfig) {
    framework = "next"
  } else if (dependencies.vite || hasViteConfig) {
    framework = "vite"
  } else if (dependencies.react) {
    framework = "react"
  }

  const hasTailwind = Boolean(
    dependencies["@tailwindcss/postcss"] || dependencies["@tailwindcss/vite"]
  )

  const usesSrcDir =
    framework === "next" ? hasSrcAppDir || hasSrcPagesDir : hasSrcDir

  const detectedPm = await detect({ cwd })
  const packageManager: PackageManager = (detectedPm as PackageManager) ?? "npm"

  return {
    framework,
    typescript: hasTsConfig,
    tailwind: hasTailwind,
    packageManager,
    srcDir: usesSrcDir,
    appDir: framework === "next" && (hasAppDir || hasSrcAppDir),
    pagesDir: framework === "next" && (hasPagesDir || hasSrcPagesDir),
    hasComponents: hasComponentsDir,
  }
}

/**
 * Validate that the project is compatible with `trix-ui init`.
 *
 * Returns hard errors for missing requirements (React/ReactDOM) and softer
 * warnings for common footguns (missing TS types, mixed Next.js routers).
 */
export async function validateProject(
  cwd: string,
  projectInfo: ProjectInfo
): Promise<ValidationResult> {
  const errors: string[] = []
  const warnings: string[] = []

  const packageJson = await readPackageJson(cwd)
  const dependencies = collectDependencies(packageJson)

  if (!dependencies.react) {
    const supportNote =
      projectInfo.framework === "unknown"
        ? "trix-ui init supports React-based projects only (React, Next.js, Vite (React))."
        : "React is required for trix-ui init."
    errors.push(
      `Project does not meet requirements: missing dependency \"react\". ${supportNote}`
    )
  }

  if (dependencies.react && !dependencies["react-dom"]) {
    errors.push(
      "Project does not meet requirements: missing dependency \"react-dom\"."
    )
  }

  if (projectInfo.typescript && !dependencies["@types/react"]) {
    warnings.push("@types/react is recommended for TypeScript projects.")
  }

  if (!projectInfo.typescript) {
    warnings.push(
      "TypeScript is not detected. TypeScript is recommended for better type safety."
    )
  }

  if (projectInfo.framework === "next") {
    if (projectInfo.pagesDir && !projectInfo.appDir) {
      warnings.push(
        "Next.js Pages Router detected. App Router is recommended for new projects."
      )
    } else if (projectInfo.appDir && projectInfo.pagesDir) {
      warnings.push(
        "Next.js App + Pages routers detected. Ensure globals and routing are aligned for both."
      )
    } else if (!projectInfo.appDir && !projectInfo.pagesDir) {
      warnings.push(
        "Next.js detected without app/ or pages/ directory. Initialization may be incomplete."
      )
    }
  }

  if (projectInfo.framework === "unknown") {
    warnings.push(
      "Could not detect framework. Manual configuration may be required."
    )
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}
