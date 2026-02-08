import fs from "node:fs/promises"
import path from "node:path"

import { ensureDir, fileExists, writeFile } from "../../lib/fs.js"
import { logger } from "../../lib/logger.js"
import type { InitConfig, InitOptions, ProjectInfo } from "./types.js"

const DIRECTIVE_REGEX = /^"use (client|server)";?$|^'use (client|server)';?$/

const NEXT_LAYOUT_FILES = [
  "layout.tsx",
  "layout.jsx",
  "layout.ts",
  "layout.js"
]

const NEXT_APP_FILES = [
  "_app.tsx",
  "_app.jsx",
  "_app.ts",
  "_app.js"
]

const REACT_ENTRY_FILES = [
  "src/main.tsx",
  "src/main.jsx",
  "src/main.ts",
  "src/main.js",
  "src/index.tsx",
  "src/index.jsx",
  "src/index.ts",
  "src/index.js"
]

/**
 * Best-effort wiring for global styles.
 *
 * Depending on the framework, we try to insert an `import "<globals>"` into the
 * most likely entry point (Next.js layout/_app, or a React entry file). Failures
 * are logged as warnings and do not block init.
 */
export async function ensureGlobalStyleImport(
  cwd: string,
  projectInfo: ProjectInfo,
  config: InitConfig,
  options: InitOptions
): Promise<void> {
  try {
    const stylesPath = path.resolve(cwd, config.paths.styles)

    if (projectInfo.framework === "next") {
      if (projectInfo.appDir) {
        await ensureNextAppLayoutImport(cwd, projectInfo, stylesPath)
        return
      }

      if (projectInfo.pagesDir) {
        await ensureNextPagesAppImport(cwd, projectInfo, stylesPath)
        return
      }
    }

    await ensureReactEntryImport(cwd, stylesPath)
  } catch (error) {
    if (!options.silent) {
      logger.warn(
        { error: (error as Error).message },
        "Unable to auto-import global styles"
      )
    }
  }
}

/**
 * Ensure Next.js App Router projects import globals from their root `layout`.
 *
 * If no layout file is found, a minimal one is created.
 */
async function ensureNextAppLayoutImport(
  cwd: string,
  projectInfo: ProjectInfo,
  stylesPath: string
): Promise<void> {
  const appDir = await resolveNextAppDir(cwd)
  const layoutPath = await findExistingFile(
    NEXT_LAYOUT_FILES.map((file) => path.join(appDir, file))
  )

  if (layoutPath) {
    await ensureImportInFile(layoutPath, stylesPath)
    return
  }

  const extension = projectInfo.typescript ? "tsx" : "jsx"
  const nextLayoutPath = path.join(appDir, `layout.${extension}`)
  const importPath = toRelativeImport(nextLayoutPath, stylesPath)

  const content = projectInfo.typescript
    ? `import type { ReactNode } from "react"\nimport "${importPath}"\n\nexport default function RootLayout({ children }: { children: ReactNode }) {\n  return (\n    <html lang=\"en\">\n      <body>{children}</body>\n    </html>\n  )\n}\n`
    : `import "${importPath}"\n\nexport default function RootLayout({ children }) {\n  return (\n    <html lang=\"en\">\n      <body>{children}</body>\n    </html>\n  )\n}\n`

  await ensureDir(path.dirname(nextLayoutPath))
  await writeFile(nextLayoutPath, content)
}

/**
 * Ensure Next.js Pages Router projects import globals from `_app`.
 *
 * If no `_app` file is found, a minimal one is created.
 */
async function ensureNextPagesAppImport(
  cwd: string,
  projectInfo: ProjectInfo,
  stylesPath: string
): Promise<void> {
  const pagesDir = await resolveNextPagesDir(cwd)
  const appPath = await findExistingFile(
    NEXT_APP_FILES.map((file) => path.join(pagesDir, file))
  )

  if (appPath) {
    await ensureImportInFile(appPath, stylesPath)
    return
  }

  const extension = projectInfo.typescript ? "tsx" : "jsx"
  const nextAppPath = path.join(pagesDir, `_app.${extension}`)
  const importPath = toRelativeImport(nextAppPath, stylesPath)

  const content = projectInfo.typescript
    ? `import type { AppProps } from "next/app"\nimport "${importPath}"\n\nexport default function App({ Component, pageProps }: AppProps) {\n  return <Component {...pageProps} />\n}\n`
    : `import "${importPath}"\n\nexport default function App({ Component, pageProps }) {\n  return <Component {...pageProps} />\n}\n`

  await ensureDir(path.dirname(nextAppPath))
  await writeFile(nextAppPath, content)
}

/**
 * Ensure a React entry file imports the global stylesheet.
 *
 * Throws if we can't find a conventional entry file to edit.
 */
async function ensureReactEntryImport(
  cwd: string,
  stylesPath: string
): Promise<void> {
  const entryPath = await findExistingFile(
    REACT_ENTRY_FILES.map((file) => path.join(cwd, file))
  )

  if (!entryPath) {
    throw new Error("No React entry file found for global styles import.")
  }

  await ensureImportInFile(entryPath, stylesPath)
}

/**
 * Resolve the effective Next.js App Router directory (`src/app` vs `app`).
 *
 * If neither exists yet, `src/app` is returned so callers have a stable target.
 */
async function resolveNextAppDir(cwd: string): Promise<string> {
  const candidates = [path.join(cwd, "src", "app"), path.join(cwd, "app")]
  for (const candidate of candidates) {
    if (await fileExists(candidate)) {
      return candidate
    }
  }

  return candidates[0]
}

/**
 * Resolve the effective Next.js Pages Router directory (`src/pages` vs `pages`).
 *
 * If neither exists yet, `src/pages` is returned so callers have a stable target.
 */
async function resolveNextPagesDir(cwd: string): Promise<string> {
  const candidates = [path.join(cwd, "src", "pages"), path.join(cwd, "pages")]
  for (const candidate of candidates) {
    if (await fileExists(candidate)) {
      return candidate
    }
  }

  return candidates[0]
}

/**
 * Return the first existing file from a list of candidates.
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
 * Convert an absolute target file into a relative import specifier from `fromFile`.
 *
 * Output always uses POSIX separators to match bundler expectations.
 */
function toRelativeImport(fromFile: string, targetFile: string): string {
  let relativePath = path.relative(path.dirname(fromFile), targetFile)
  relativePath = relativePath.replace(/\\/g, "/")

  if (!relativePath.startsWith(".")) {
    relativePath = `./${relativePath}`
  }

  return relativePath
}

/**
 * Insert a global style import into a source file if it isn't already present.
 */
async function ensureImportInFile(
  filePath: string,
  stylesPath: string
): Promise<void> {
  const content = await fs.readFile(filePath, "utf-8")
  const importPath = toRelativeImport(filePath, stylesPath)

  if (hasStyleImport(content, importPath)) {
    return
  }

  const updated = insertStyleImport(content, importPath)
  await writeFile(filePath, updated)
}

/**
 * Check whether the file already imports the global stylesheet.
 *
 * We accept either an exact match (the computed relative path) or any import of
 * a `globals.css` file to avoid duplicate globals.
 */
function hasStyleImport(content: string, importPath: string): boolean {
  const escaped = importPath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  if (new RegExp(`['"]${escaped}['"]`).test(content)) {
    return true
  }

  return /['"][^'"]*globals\.css['"]/.test(content)
}

/**
 * Add `import "<path>"` near the top of a module without breaking directives.
 *
 * The import is placed after a shebang and `"use client/server"` directives, and
 * after any existing import block when present.
 */
function insertStyleImport(content: string, importPath: string): string {
  const eol = content.includes("\r\n") ? "\r\n" : "\n"
  const lines = content.split(/\r?\n/)

  let index = 0
  if (lines[0]?.startsWith("#!")) {
    index = 1
  }

  while (index < lines.length && DIRECTIVE_REGEX.test(lines[index].trim())) {
    index += 1
  }

  let lastImportIndex = -1
  for (let i = index; i < lines.length; i += 1) {
    const line = lines[i]
    if (/^\s*import\s/.test(line)) {
      lastImportIndex = i
      continue
    }

    if (line.trim() !== "") {
      break
    }
  }

  const insertAt = lastImportIndex >= 0 ? lastImportIndex + 1 : index
  lines.splice(insertAt, 0, `import "${importPath}"`, "")

  return lines.join(eol)
}
