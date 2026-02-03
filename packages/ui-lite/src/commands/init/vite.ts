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
    if (content.includes("tsconfigPaths(")) {
      return
    }

    const isCommonJs =
      configPath.endsWith(".cjs") || /module\.exports/.test(content)

    const withImport = content.includes("vite-tsconfig-paths")
      ? content
      : insertImport(content, isCommonJs)
    const withPlugin = insertPlugin(withImport)

    if (withPlugin === content) {
      logger.warn(
        { configPath },
        "Unable to auto-inject vite-tsconfig-paths. Please add it manually."
      )
      return
    }

    await writeFile(configPath, withPlugin)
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

  const directDefineConfig = /defineConfig\s*\(\s*\{/.exec(content)
  if (directDefineConfig) {
    const braceIndex =
      directDefineConfig.index +
      directDefineConfig[0].lastIndexOf("{")
    return insertPluginsAt(content, braceIndex)
  }

  const arrowDefineConfig = /defineConfig[\s\S]*?=>\s*\(\s*\{/.exec(content)
  if (arrowDefineConfig) {
    const braceIndex =
      arrowDefineConfig.index + arrowDefineConfig[0].lastIndexOf("{")
    return insertPluginsAt(content, braceIndex)
  }

  const exportDefault = /export\s+default\s+\{/.exec(content)
  if (exportDefault) {
    const braceIndex =
      exportDefault.index + exportDefault[0].lastIndexOf("{")
    return insertPluginsAt(content, braceIndex)
  }

  const moduleExports = /module\.exports\s*=\s*\{/.exec(content)
  if (moduleExports) {
    const braceIndex =
      moduleExports.index + moduleExports[0].lastIndexOf("{")
    return insertPluginsAt(content, braceIndex)
  }

  return content
}

function insertPluginsAt(content: string, braceIndex: number): string {
  if (braceIndex < 0 || braceIndex >= content.length) {
    return content
  }

  return (
    content.slice(0, braceIndex + 1) +
    `\n  plugins: [tsconfigPaths()],` +
    content.slice(braceIndex + 1)
  )
}
