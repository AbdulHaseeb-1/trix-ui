import path from "node:path"

import {
  applyEdits,
  modify,
  parseTree
} from "jsonc-parser"

import { directoryExists, fileExists, readFile, writeFile } from "../../lib/fs.js"
import type { ProjectInfo } from "./types.js"

interface TsConfigReference {
  path?: string
}

interface TsConfigCompilerOptions {
  baseUrl?: string
  paths?: Record<string, string[]>
  jsx?: string
  [key: string]: unknown
}

interface TsConfigJson {
  compilerOptions?: TsConfigCompilerOptions
  references?: TsConfigReference[]
  include?: string[]
  files?: string[]
  extends?: string
  [key: string]: unknown
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function normalizePathSegment(value: string): string {
  const normalized = path.posix
    .normalize(value.replace(/\\/g, "/").trim())
    .replace(/\/+$/, "")

  return normalized.length > 0 ? normalized : "."
}

function isEscaped(input: string, index: number): boolean {
  let slashCount = 0
  for (let i = index - 1; i >= 0 && input[i] === "\\"; i -= 1) {
    slashCount += 1
  }
  return slashCount % 2 === 1
}

function findNextMeaningfulChar(
  input: string,
  startIndex: number
): string {
  let index = startIndex

  while (index < input.length) {
    const char = input[index]
    const next = input[index + 1]

    if (char === " " || char === "\t" || char === "\n" || char === "\r") {
      index += 1
      continue
    }

    if (char === "/" && next === "/") {
      index += 2
      while (
        index < input.length &&
        input[index] !== "\n" &&
        input[index] !== "\r"
      ) {
        index += 1
      }
      continue
    }

    if (char === "/" && next === "*") {
      index += 2
      while (index < input.length) {
        if (input[index] === "*" && input[index + 1] === "/") {
          index += 2
          break
        }
        index += 1
      }
      continue
    }

    return char
  }

  return ""
}

function sanitizeJsonc(input: string): string {
  let output = ""
  let index = 0
  let inString = false
  let inLineComment = false
  let inBlockComment = false

  while (index < input.length) {
    const char = input[index]
    const next = input[index + 1]

    if (inLineComment) {
      if (char === "\n" || char === "\r") {
        inLineComment = false
        output += char
      }
      index += 1
      continue
    }

    if (inBlockComment) {
      if (char === "*" && next === "/") {
        inBlockComment = false
        index += 2
        continue
      }
      index += 1
      continue
    }

    if (inString) {
      output += char
      if (char === "\"" && !isEscaped(input, index)) {
        inString = false
      }
      index += 1
      continue
    }

    if (char === "\"") {
      inString = true
      output += char
      index += 1
      continue
    }

    if (char === "/" && next === "/") {
      inLineComment = true
      index += 2
      continue
    }

    if (char === "/" && next === "*") {
      inBlockComment = true
      index += 2
      continue
    }

    if (char === ",") {
      const nextMeaningful = findNextMeaningfulChar(input, index + 1)
      if (nextMeaningful === "}" || nextMeaningful === "]") {
        index += 1
        continue
      }
    }

    output += char
    index += 1
  }

  return output
}

function parseJsonc<T extends Record<string, unknown>>(
  content: string,
  filePath: string
): T {
  try {
    const sanitized = sanitizeJsonc(content)
    const parsed = JSON.parse(sanitized) as unknown

    if (!isRecord(parsed)) {
      throw new Error("Root value must be an object")
    }

    return parsed as T
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error"
    throw new Error(
      `Invalid JSON in ${path.basename(filePath)}: ${message}`
    )
  }
}

type JsoncPath = Array<string | number>

type JsoncUpdate = {
  path: JsoncPath
  value: unknown
}

function detectEol(input: string): string {
  return input.includes("\r\n") ? "\r\n" : "\n"
}

function applyJsoncUpdates(
  content: string,
  updates: JsoncUpdate[]
): { content: string; didChange: boolean } {
  let next = content
  let didChange = false
  const eol = detectEol(content)

  for (const update of updates) {
    const tree = parseTree(next)
    if (!tree) {
      throw new Error("Invalid config: failed to parse JSON.")
    }

    const edits = modify(next, update.path, update.value, {
      formattingOptions: {
        insertSpaces: true,
        tabSize: 2,
        eol
      }
    })

    if (edits.length === 0) {
      continue
    }

    next = applyEdits(next, edits)
    didChange = true
  }

  return { content: next, didChange }
}

async function readTsConfig(filePath: string): Promise<TsConfigJson> {
  const content = await readFile(filePath)
  return parseJsonc<TsConfigJson>(content, filePath)
}

function getCompilerOptions(
  tsconfig: TsConfigJson
): TsConfigCompilerOptions {
  if (!tsconfig.compilerOptions) {
    tsconfig.compilerOptions = {}
  }

  if (!isRecord(tsconfig.compilerOptions)) {
    throw new Error("Invalid config: compilerOptions must be an object.")
  }

  return tsconfig.compilerOptions as TsConfigCompilerOptions
}

function getPaths(
  compilerOptions: TsConfigCompilerOptions
): Record<string, string[]> {
  if (!compilerOptions.paths) {
    compilerOptions.paths = {}
  }

  if (!isRecord(compilerOptions.paths)) {
    throw new Error("Invalid config: compilerOptions.paths must be an object.")
  }

  return compilerOptions.paths as Record<string, string[]>
}

function computeAliasTarget(
  baseUrl: string,
  projectInfo: ProjectInfo
): string {
  const normalizedBaseUrl = normalizePathSegment(baseUrl)
  const aliasRoot = projectInfo.srcDir ? "src" : "."

  if (normalizedBaseUrl === ".") {
    return aliasRoot === "." ? "./*" : `${aliasRoot}/*`
  }

  const targetRoot = aliasRoot === "." ? "." : aliasRoot
  const relative = path.posix.relative(normalizedBaseUrl, targetRoot)

  if (relative === "" || relative === ".") {
    return "*"
  }

  return `${relative}/*`
}

function isLikelyAppConfig(tsconfig: TsConfigJson): boolean {
  if (Array.isArray(tsconfig.include)) {
    const hasSrc = tsconfig.include.some(
      (value) => typeof value === "string" && value.includes("src")
    )
    if (hasSrc) {
      return true
    }
  }

  if (Array.isArray(tsconfig.files)) {
    const hasSrc = tsconfig.files.some(
      (value) => typeof value === "string" && value.includes("src")
    )
    if (hasSrc) {
      return true
    }
  }

  return Boolean(
    tsconfig.compilerOptions &&
      typeof tsconfig.compilerOptions.jsx === "string"
  )
}

async function resolveReferencePaths(
  cwd: string,
  references: TsConfigReference[]
): Promise<string[]> {
  const resolved: string[] = []

  for (const reference of references) {
    if (!reference.path) {
      continue
    }

    const referencePath = path.resolve(cwd, reference.path)

    if (await fileExists(referencePath)) {
      resolved.push(referencePath)
      continue
    }

    if (await directoryExists(referencePath)) {
      const configPath = path.join(referencePath, "tsconfig.json")
      if (await fileExists(configPath)) {
        resolved.push(configPath)
      }
      continue
    }

    if (!referencePath.endsWith(".json")) {
      const jsonPath = `${referencePath}.json`
      if (await fileExists(jsonPath)) {
        resolved.push(jsonPath)
      }
    }
  }

  return resolved
}

async function resolveTsConfigTargets(cwd: string): Promise<string[]> {
  const rootPath = path.join(cwd, "tsconfig.json")

  if (!(await fileExists(rootPath))) {
    return []
  }

  const rootConfig = await readTsConfig(rootPath)
  const references = Array.isArray(rootConfig.references)
    ? rootConfig.references
    : []

  if (references.length === 0) {
    return [rootPath]
  }

  const referencePaths = await resolveReferencePaths(cwd, references)

  if (referencePaths.length === 0) {
    return []
  }

  const appConfigPaths: string[] = []

  for (const referencePath of referencePaths) {
    const referenceConfig = await readTsConfig(referencePath)
    if (isLikelyAppConfig(referenceConfig)) {
      appConfigPaths.push(referencePath)
    }
  }

  return appConfigPaths.length > 0 ? appConfigPaths : referencePaths
}

async function updateConfigFile(
  filePath: string,
  projectInfo: ProjectInfo,
  label: string
): Promise<boolean> {
  const content = await readFile(filePath)
  const tsconfig = parseJsonc<TsConfigJson>(content, filePath)

  const compilerOptions = getCompilerOptions(tsconfig)
  const baseUrlValue =
    typeof compilerOptions.baseUrl === "string"
      ? compilerOptions.baseUrl.trim()
      : ""
  const effectiveBaseUrl = baseUrlValue.length > 0 ? baseUrlValue : "."

  const updates: JsoncUpdate[] = []

  if (!compilerOptions.baseUrl || baseUrlValue.length === 0) {
    updates.push({
      path: ["compilerOptions", "baseUrl"],
      value: effectiveBaseUrl
    })
  }

  const paths = getPaths(compilerOptions)
  const existingAlias = paths["@/*"]

  if (existingAlias === undefined) {
    const aliasTarget = computeAliasTarget(
      effectiveBaseUrl,
      projectInfo
    )
    updates.push({
      path: ["compilerOptions", "paths", "@/*"],
      value: [aliasTarget]
    })
  } else if (
    !Array.isArray(existingAlias) ||
    existingAlias.some((value) => typeof value !== "string")
  ) {
    throw new Error(
      `Invalid ${label}: compilerOptions.paths["@/*"] must be an array of strings in ${path.basename(filePath)}`
    )
  }

  if (updates.length === 0) {
    return false
  }

  const result = applyJsoncUpdates(content, updates)
  if (result.didChange) {
    await writeFile(filePath, result.content)
  }

  return result.didChange
}

export async function setupTypeScriptPaths(
  cwd: string,
  projectInfo: ProjectInfo
): Promise<void> {
  if (!projectInfo.typescript) {
    return
  }

  const targets = await resolveTsConfigTargets(cwd)

  if (targets.length === 0) {
    throw new Error(
      "No tsconfig files found for TypeScript path alias setup."
    )
  }

  const uniqueTargets = Array.from(new Set(targets))

  for (const target of uniqueTargets) {
    await updateConfigFile(target, projectInfo, "tsconfig")
  }
}

export async function setupJavaScriptPaths(
  cwd: string,
  projectInfo: ProjectInfo
): Promise<void> {
  if (projectInfo.typescript) {
    return
  }

  const jsconfigPath = path.join(cwd, "jsconfig.json")

  if (!(await fileExists(jsconfigPath))) {
    const aliasTarget = computeAliasTarget(".", projectInfo)
    const content = JSON.stringify(
      {
        compilerOptions: {
          baseUrl: ".",
          paths: {
            "@/*": [aliasTarget]
          }
        }
      },
      null,
      2
    )
    await writeFile(jsconfigPath, content + "\n")
    return
  }

  await updateConfigFile(jsconfigPath, projectInfo, "jsconfig")
}
