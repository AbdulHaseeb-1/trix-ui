import { promises as fs } from "node:fs"
import path from "node:path"

import type {
  RegistryConfig,
  RegistryConfigInput,
  TrixUIConfig,
} from "./config.js"
import { fileExists, readJsonFile } from "./fs.js"
import { logger } from "./logger.js"
import { getBundledRegistryPath, getBundledTemplatesPath } from "./paths.js"

export type RegistryFile = {
  source: string
  target: string
}

export type RegistryDependencies = {
  npm?: string[]
  local?: string[]
}

export type RegistryItem = {
  name: string
  description: string
  files: RegistryFile[]
  dependencies?: RegistryDependencies
  tailwindPluginsNeeded?: string[]
  notes?: string
}

export type RegistryIndex = {
  version: number
  components: RegistryItem[]
  sections?: RegistryItem[]
  wrappers?: RegistryItem[]
  composites?: RegistryItem[]
}

export type ResolvedRegistrySource = {
  type: "bundled" | "local"
  registryPath: string
  templatesPath: string
}

function normalizeRegistryConfig(
  registry?: RegistryConfigInput
): RegistryConfig {
  if (!registry) {
    return { type: "bundled" }
  }

  if (typeof registry === "string") {
    if (registry === "bundled") {
      return { type: "bundled" }
    }
    return { type: "local", path: registry }
  }

  if (registry.type === "bundled") {
    return { type: "bundled" }
  }

  if (registry.type === "local") {
    if (!registry.path || typeof registry.path !== "string") {
      throw new Error("Registry config missing required 'path' value.")
    }

    if (
      registry.templates !== undefined &&
      typeof registry.templates !== "string"
    ) {
      throw new Error("Registry config 'templates' must be a string.")
    }

    return registry
  }

  throw new Error("Invalid registry config. Use 'bundled' or 'local'.")
}

export function resolveRegistrySource(
  config: TrixUIConfig,
  cwd: string
): ResolvedRegistrySource {
  const normalized = normalizeRegistryConfig(config.registry)

  if (normalized.type === "bundled") {
    return {
      type: "bundled",
      registryPath: getBundledRegistryPath(),
      templatesPath: getBundledTemplatesPath(),
    }
  }

  const registryPath = path.resolve(cwd, normalized.path)
  const templatesPath = normalized.templates
    ? path.resolve(cwd, normalized.templates)
    : path.resolve(path.dirname(registryPath), "..", "templates")

  return {
    type: "local",
    registryPath,
    templatesPath,
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function ensureString(value: unknown, label: string): string {
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`Registry ${label} must be a non-empty string.`)
  }
  return value
}

function ensureStringArray(value: unknown, label: string): string[] {
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
    throw new Error(`Registry ${label} must be an array of strings.`)
  }
  return value
}

function parseRegistryFile(value: unknown, label: string): RegistryFile {
  if (!isRecord(value)) {
    throw new Error(`Registry ${label} must be an object.`)
  }

  return {
    source: ensureString(value.source, `${label}.source`),
    target: ensureString(value.target, `${label}.target`),
  }
}

function parseRegistryDependencies(
  value: unknown,
  label: string
): RegistryDependencies | undefined {
  if (value === undefined) {
    return undefined
  }

  if (!isRecord(value)) {
    throw new Error(`Registry ${label} must be an object.`)
  }

  const npm =
    value.npm === undefined
      ? undefined
      : ensureStringArray(value.npm, `${label}.npm`)
  const local =
    value.local === undefined
      ? undefined
      : ensureStringArray(value.local, `${label}.local`)

  const dependencies: RegistryDependencies = {}

  if (npm) {
    dependencies.npm = npm
  }

  if (local) {
    dependencies.local = local
  }

  return dependencies
}

function parseRegistryItem(value: unknown, label: string): RegistryItem {
  if (!isRecord(value)) {
    throw new Error(`Registry ${label} must be an object.`)
  }

  if (!Array.isArray(value.files)) {
    throw new Error(`Registry ${label}.files must be an array.`)
  }

  const files = value.files.map((file, index) =>
    parseRegistryFile(file, `${label}.files[${index}]`)
  )

  const tailwindPluginsNeeded =
    value.tailwindPluginsNeeded === undefined
      ? undefined
      : ensureStringArray(
          value.tailwindPluginsNeeded,
          `${label}.tailwindPluginsNeeded`
        )

  const notes =
    value.notes === undefined
      ? undefined
      : ensureString(value.notes, `${label}.notes`)

  return {
    name: ensureString(value.name, `${label}.name`),
    description: ensureString(value.description, `${label}.description`),
    files,
    dependencies: parseRegistryDependencies(
      value.dependencies,
      `${label}.dependencies`
    ),
    tailwindPluginsNeeded,
    notes,
  }
}

function parseRegistryIndex(value: unknown, filePath: string): RegistryIndex {
  if (!isRecord(value)) {
    throw new Error(`Registry ${filePath} must be a JSON object.`)
  }

  if (typeof value.version !== "number") {
    throw new Error(`Registry ${filePath} missing numeric 'version'.`)
  }

  if (!Array.isArray(value.components)) {
    throw new Error(`Registry ${filePath} missing 'components' array.`)
  }

  const components = value.components.map((item, index) =>
    parseRegistryItem(item, `components[${index}]`)
  )

  let sections: RegistryItem[] | undefined
  if (value.sections !== undefined) {
    if (!Array.isArray(value.sections)) {
      throw new Error(`Registry ${filePath} 'sections' must be an array.`)
    }
    sections = value.sections.map((item, index) =>
      parseRegistryItem(item, `sections[${index}]`)
    )
  }

  let wrappers: RegistryItem[] | undefined
  if (value.wrappers !== undefined) {
    if (!Array.isArray(value.wrappers)) {
      throw new Error(`Registry ${filePath} 'wrappers' must be an array.`)
    }
    wrappers = value.wrappers.map((item, index) =>
      parseRegistryItem(item, `wrappers[${index}]`)
    )
  }

  let composites: RegistryItem[] | undefined
  if (value.composites !== undefined) {
    if (!Array.isArray(value.composites)) {
      throw new Error(`Registry ${filePath} 'composites' must be an array.`)
    }
    composites = value.composites.map((item, index) =>
      parseRegistryItem(item, `composites[${index}]`)
    )
  }

  return {
    version: value.version,
    components,
    sections,
    wrappers,
    composites,
  }
}

async function readRegistryFile(filePath: string): Promise<RegistryIndex> {
  if (!(await fileExists(filePath))) {
    throw new Error(`Registry file not found: ${filePath}`)
  }

  const parsed = await readJsonFile(filePath)

  return parseRegistryIndex(parsed, filePath)
}

export async function loadRegistry(
  config: TrixUIConfig,
  cwd: string
): Promise<RegistryIndex> {
  const { registryPath } = resolveRegistrySource(config, cwd)
  return readRegistryFile(registryPath)
}

export async function loadBundledRegistry(): Promise<RegistryIndex> {
  const registryPath = getBundledRegistryPath()
  return readRegistryFile(registryPath)
}

export function getRegistrySections(registry: RegistryIndex): RegistryItem[] {
  return registry.sections ?? []
}

export function getRegistryWrappers(registry: RegistryIndex): RegistryItem[] {
  return registry.wrappers ?? []
}

export function getRegistryComposites(registry: RegistryIndex): RegistryItem[] {
  return registry.composites ?? []
}
