import fs from "node:fs/promises"
import path from "node:path"

import { fileExists, writeFile } from "../../lib/fs.js"
import { logger } from "../../lib/logger.js"
import { collectDependencies, readPackageJson } from "./package-json.js"
import type { ProjectInfo } from "./types.js"

const SHADCN_VITE_DOCS_URL = "https://ui.shadcn.com/docs/installation/vite"
const VITE_ALIAS_DOCS_URL =
  "https://vitejs.dev/config/shared-options.html#resolve-alias"

const VITE_CONFIG_FILES = [
  "vite.config.ts",
  "vite.config.js",
  "vite.config.mjs",
  "vite.config.cjs"
]

/**
 * Validate that Vite can resolve `@/*` imports at runtime.
 *
 * TypeScript `paths` only affects the typechecker/editor. Vite still needs a
 * resolver alias (or `vite-tsconfig-paths`) to handle `@/...` during dev/build.
 *
 * Throws a descriptive error when the Vite config is missing or does not define
 * an `@` alias.
 */
export async function validateViteAliasSupport(
  cwd: string,
  projectInfo: ProjectInfo
): Promise<void> {
  if (projectInfo.framework !== "vite") {
    return
  }

  const configPath = await findExistingFile(
    VITE_CONFIG_FILES.map((file) => path.join(cwd, file))
  )

  if (!configPath) {
    throw buildMissingViteConfigError()
  }

  const content = await fs.readFile(configPath, "utf-8")

  if (hasAtAlias(content) || content.includes("tsconfigPaths(")) {
    return
  }

  throw buildMissingViteAliasError(configPath, projectInfo)
}

/**
 * Error when no Vite config file exists in the project root.
 */
function buildMissingViteConfigError(): Error {
  const message = [
    "Unable to find a Vite config file.",
    "",
    `trix-ui generates imports like \"@/...\". Vite must be configured to resolve them at runtime.`,
    "",
    `Expected one of: ${VITE_CONFIG_FILES.join(", ")}`,
    "",
    "Docs:",
    `- shadcn/ui (Vite): ${SHADCN_VITE_DOCS_URL}`,
    `- Vite resolve.alias: ${VITE_ALIAS_DOCS_URL}`
  ].join("\n")

  return new Error(message)
}

/**
 * Error when the Vite config exists but does not define an `@` alias.
 */
function buildMissingViteAliasError(
  configPath: string,
  projectInfo: ProjectInfo
): Error {
  const aliasRoot = projectInfo.srcDir ? "./src" : "./"
  const snippet = [
    "import path from \"node:path\"",
    "",
    "export default {",
    "  resolve: {",
    "    alias: {",
    `      \"@\": path.resolve(__dirname, \"${aliasRoot}\")`,
    "    }",
    "  }",
    "}"
  ].join("\n")

  const message = [
    `Missing Vite alias for \"@\" in ${path.basename(configPath)}.`,
    "",
    "TypeScript \"paths\" does not configure the Vite resolver. Add a runtime alias (or enable vite-tsconfig-paths):",
    snippet,
    "",
    "Note: If your Vite config runs as ESM (no __dirname), use the URL-based alias example from the Vite docs link below.",
    "",
    "Docs:",
    `- shadcn/ui (Vite): ${SHADCN_VITE_DOCS_URL}`,
    `- Vite resolve.alias: ${VITE_ALIAS_DOCS_URL}`
  ].join("\n")

  return new Error(message)
}

/**
 * Ensure Vite projects can resolve `@/*` imports during local development/build.
 *
 * This is a best-effort edit of an existing Vite config:
 * - Enables `vite-tsconfig-paths` when installed
 * - Adds a `resolve.alias` entry for `@` -> project root (or `src/`)
 *
 * If we can't confidently patch the file, we log a warning and move on.
 */
export async function ensureViteAliasSupport(
  cwd: string,
  projectInfo: ProjectInfo,
  options?: { shouldLog?: boolean }
): Promise<void> {
  if (projectInfo.framework !== "vite") {
    return
  }

  const shouldLog = options?.shouldLog ?? true

  try {
    const hasViteTsconfigPathsDependency = await (async (): Promise<boolean> => {
      try {
        const packageJson = await readPackageJson(cwd)
        const dependencies = collectDependencies(packageJson)
        return Boolean(dependencies["vite-tsconfig-paths"])
      } catch {
        return false
      }
    })()

    const configPath = await findExistingFile(
      VITE_CONFIG_FILES.map((file) => path.join(cwd, file))
    )

    if (!configPath) {
      if (shouldLog) {
        logger.warn("Vite config not found. Skipping alias setup.")
      }
      return
    }

    const content = await fs.readFile(configPath, "utf-8")

    const isCommonJs =
      configPath.endsWith(".cjs") || /module\.exports/.test(content)

    let next = content
    const needsPlugin = !next.includes("tsconfigPaths(")
    if (needsPlugin && hasViteTsconfigPathsDependency) {
      const withImport = next.includes("vite-tsconfig-paths")
        ? next
        : insertImport(next, isCommonJs)
      const withPlugin = insertPlugin(withImport)
      if (withPlugin === withImport) {
        if (shouldLog) {
          logger.warn(
            { configPath },
            "Unable to auto-inject vite-tsconfig-paths. Please add it manually."
          )
        }
      } else {
        next = withPlugin
      }
    } else if (needsPlugin && !hasViteTsconfigPathsDependency) {
      if (shouldLog) {
        logger.warn(
          { configPath },
          "vite-tsconfig-paths is not installed. Skipping plugin injection."
        )
      }
    }

    next = ensureAlias(next, projectInfo, isCommonJs)

    if (next === content) {
      return
    }

    await writeFile(configPath, next)
  } catch (error) {
    if (shouldLog) {
      logger.warn(
        { error: (error as Error).message },
        "Failed to update Vite config for aliases."
      )
    }
  }
}

/**
 * Return the first existing file path from the given candidates.
 */
async function findExistingFile(candidates: string[]): Promise<string | null> {
  for (const candidate of candidates) {
    if (await fileExists(candidate)) {
      return candidate
    }
  }

  return null
}

/**
 * Insert an import/require for `vite-tsconfig-paths` near the top of the config.
 */
function insertImport(content: string, useCommonJs: boolean): string {
  const importStatement = useCommonJs
    ? "const tsconfigPaths = require(\"vite-tsconfig-paths\")"
    : "import tsconfigPaths from \"vite-tsconfig-paths\""

  if (content.includes("tsconfigPaths")) {
    return content
  }

  const importRegex = /^import[^\n]*$/gm
  let lastMatch: RegExpExecArray | null = null
  let match: RegExpExecArray | null = null

  while ((match = importRegex.exec(content))) {
    lastMatch = match
  }

  if (lastMatch) {
    const insertAt = lastMatch.index + lastMatch[0].length
    return `${content.slice(0, insertAt)}\n${importStatement}\n${content.slice(insertAt)}`
  }

  if (!useCommonJs) {
    return `${importStatement}\n${content}`
  }

  return `${importStatement}\n\n${content}`
}

/**
 * Ensure `tsconfigPaths()` is included in the Vite `plugins` array.
 */
function insertPlugin(content: string): string {
  if (content.includes("tsconfigPaths(")) {
    return content
  }

  const pluginsRegex = /plugins\s*:\s*\[/
  if (pluginsRegex.test(content)) {
    return content.replace(pluginsRegex, (match) => `${match}tsconfigPaths(), `)
  }

  const braceIndex = findConfigObjectBrace(content)
  if (braceIndex === -1) {
    return content
  }

  return insertObjectProperty(content, braceIndex, `\n  plugins: [tsconfigPaths()],`)
}

/**
 * Insert a property into the root config object given the index of its `{`.
 */
function insertObjectProperty(
  content: string,
  braceIndex: number,
  insertion: string
): string {
  if (braceIndex < 0 || braceIndex >= content.length) {
    return content
  }

  return (
    content.slice(0, braceIndex + 1) + insertion + content.slice(braceIndex + 1)
  )
}

/**
 * Ensure the Vite config has an `@` alias that matches init's path alias expectations.
 *
 * The alias points to project root (or `src/`) and is written using an expression
 * that's valid for the module format (CJS `__dirname` vs ESM `import.meta.url`).
 */
function ensureAlias(
  content: string,
  projectInfo: ProjectInfo,
  isCommonJs: boolean
): string {
  if (hasAtAlias(content)) {
    return content
  }

  const aliasRoot = projectInfo.srcDir ? "src" : "."
  const aliasExpression = isCommonJs
    ? `path.resolve(__dirname, "${aliasRoot}")`
    : `fileURLToPath(new URL("${aliasRoot === "." ? "./" : `./${aliasRoot}`}", import.meta.url))`

  let next = content

  if (isCommonJs) {
    next = ensureCommonJsPathImport(next)
  } else {
    next = ensureEsmUrlImport(next)
  }

  const withAlias = insertAlias(next, aliasExpression)
  return withAlias
}

/**
 * Quick check for an existing `@` alias definition (object or array form).
 */
function hasAtAlias(content: string): boolean {
  // Strip comments to avoid false positives
  const commentsParams: [RegExp, string][] = [
    [/\/\*[\s\S]*?\*\//g, ""], // Multi-line comments
    [/\/\/.*/g, ""] // Single-line comments
  ]

  const cleanContent = commentsParams.reduce(
    (acc, [regex, replacement]) => acc.replace(regex, replacement),
    content
  )

  if (/(find\s*:\s*['"]@['"])/.test(cleanContent)) {
    return true
  }

  return /['"]@['"]\s*:/.test(cleanContent)
}

/**
 * Ensure `path` is available in CommonJS configs so we can use `path.resolve(...)`.
 */
function ensureCommonJsPathImport(content: string): string {
  if (/require\(["']node:path["']\)/.test(content)) {
    return content
  }
  if (/require\(["']path["']\)/.test(content)) {
    return content
  }
  if (/from\s+["']node:path["']/.test(content)) {
    return content
  }
  if (/from\s+["']path["']/.test(content)) {
    return content
  }

  return `const path = require("node:path")\n${content}`
}

/**
 * Ensure ESM configs import `fileURLToPath` so we can build an absolute alias path.
 */
function ensureEsmUrlImport(content: string): string {
  if (content.includes("fileURLToPath")) {
    return content
  }

  const importStatement = `import { fileURLToPath } from "node:url"`
  return insertImportStatement(content, importStatement)
}

/**
 * Insert an `@` alias into the config in whichever shape it already uses.
 */
function insertAlias(content: string, aliasExpression: string): string {
  const aliasObject = /alias\s*:\s*\{/.exec(content)
  if (aliasObject) {
    const insertAt = aliasObject.index + aliasObject[0].length
    return (
      content.slice(0, insertAt) +
      `\n    "@": ${aliasExpression},` +
      content.slice(insertAt)
    )
  }

  const aliasArray = /alias\s*:\s*\[/.exec(content)
  if (aliasArray) {
    const insertAt = aliasArray.index + aliasArray[0].length
    return (
      content.slice(0, insertAt) +
      `\n    { find: "@", replacement: ${aliasExpression} },` +
      content.slice(insertAt)
    )
  }

  const resolveObject = /resolve\s*:\s*\{/.exec(content)
  if (resolveObject) {
    const insertAt = resolveObject.index + resolveObject[0].length
    return (
      content.slice(0, insertAt) +
      `\n    alias: { "@": ${aliasExpression} },` +
      content.slice(insertAt)
    )
  }

  const braceIndex = findConfigObjectBrace(content)
  if (braceIndex === -1) {
    return content
  }

  return insertObjectProperty(
    content,
    braceIndex,
    `\n  resolve: { alias: { "@": ${aliasExpression} } },`
  )
}

/**
 * Add an import statement after the last existing import (or at the top).
 */
function insertImportStatement(content: string, statement: string): string {
  if (content.includes(statement)) {
    return content
  }

  const importRegex = /^import[^\n]*$/gm
  let lastMatch: RegExpExecArray | null = null
  let match: RegExpExecArray | null = null

  while ((match = importRegex.exec(content))) {
    lastMatch = match
  }

  if (lastMatch) {
    const insertAt = lastMatch.index + lastMatch[0].length
    return `${content.slice(0, insertAt)}\n${statement}\n${content.slice(insertAt)}`
  }

  return `${statement}\n${content}`
}

/**
 * Find the index of the opening `{` for the exported Vite config object.
 *
 * Supports common patterns (`defineConfig({})`, `export default {}`, `module.exports = {}`).
 * Returns `-1` when the file isn't in a shape we know how to patch safely.
 */
function findConfigObjectBrace(content: string): number {
  const directDefineConfig = /defineConfig\s*\(\s*\{/.exec(content)
  if (directDefineConfig) {
    return directDefineConfig.index + directDefineConfig[0].lastIndexOf("{")
  }

  const arrowDefineConfig = /defineConfig[\s\S]*?=>\s*\(\s*\{/.exec(content)
  if (arrowDefineConfig) {
    return arrowDefineConfig.index + arrowDefineConfig[0].lastIndexOf("{")
  }

  const exportDefault = /export\s+default\s+\{/.exec(content)
  if (exportDefault) {
    return exportDefault.index + exportDefault[0].lastIndexOf("{")
  }

  const moduleExports = /module\.exports\s*=\s*\{/.exec(content)
  if (moduleExports) {
    return moduleExports.index + moduleExports[0].lastIndexOf("{")
  }

  return -1
}
