import fs from "node:fs/promises"
import path from "node:path"

import { fileExists, writeFile } from "../../lib/fs.js"
import { logger } from "../../lib/logger.js"
import type { ProjectInfo } from "./types.js"

const VITE_CONFIG_FILES = [
  "vite.config.ts",
  "vite.config.js",
  "vite.config.mjs",
  "vite.config.cjs"
]

export async function ensureViteAliasSupport(
  cwd: string,
  projectInfo: ProjectInfo
): Promise<void> {
  if (projectInfo.framework !== "vite") {
    return
  }

  try {
    const configPath = await findExistingFile(
      VITE_CONFIG_FILES.map((file) => path.join(cwd, file))
    )

    if (!configPath) {
      logger.warn("Vite config not found. Skipping alias setup.")
      return
    }

    const content = await fs.readFile(configPath, "utf-8")

    const isCommonJs =
      configPath.endsWith(".cjs") || /module\.exports/.test(content)

    let next = content
    const needsPlugin = !next.includes("tsconfigPaths(")
    if (needsPlugin) {
      const withImport = next.includes("vite-tsconfig-paths")
        ? next
        : insertImport(next, isCommonJs)
      const withPlugin = insertPlugin(withImport)
      if (withPlugin === next) {
        logger.warn(
          { configPath },
          "Unable to auto-inject vite-tsconfig-paths. Please add it manually."
        )
      } else {
        next = withPlugin
      }
    }

    next = ensureAlias(next, projectInfo, isCommonJs)

    if (next === content) {
      return
    }

    await writeFile(configPath, next)
  } catch (error) {
    logger.warn(
      { error: (error as Error).message },
      "Failed to update Vite config for aliases."
    )
  }
}

async function findExistingFile(candidates: string[]): Promise<string | null> {
  for (const candidate of candidates) {
    if (await fileExists(candidate)) {
      return candidate
    }
  }

  return null
}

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

function hasAtAlias(content: string): boolean {
  if (/(find\s*:\s*['"]@['"])/.test(content)) {
    return true
  }

  return /['"]@['"]\s*:/.test(content)
}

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

function ensureEsmUrlImport(content: string): string {
  if (content.includes("fileURLToPath")) {
    return content
  }

  const importStatement = `import { fileURLToPath } from "node:url"`
  return insertImportStatement(content, importStatement)
}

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
