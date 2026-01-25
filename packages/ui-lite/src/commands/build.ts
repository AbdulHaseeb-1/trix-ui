import path from "node:path"
import { promises as fs } from "node:fs"
import { Command } from "commander"
import { Project } from "ts-morph"

import {
  registryIndexSchema,
  registrySchema,
  type Registry,
  type RegistryBaseItem,
  type RegistryItem
} from "../schema/index.js"
import {
  transformIcons,
  transformMenu,
  transformRender,
  type TransformConfig
} from "../utils/index.js"

const DEFAULT_ITEM_SCHEMA =
  "https://ui.shadcn.com/schema/registry-item.json"

type BuildOptions = {
  output?: string
  style?: string
  iconLibrary?: string
  menuColor?: string
  schema?: string
}

type RegistryPayload = {
  registry?: Registry
  items: RegistryItem[]
}

export const buildCommand = new Command("build")
  .description("Build registry items into JSON files")
  .argument("[registry]", "path to registry.json", "registry.json")
  .option("--output <dir>", "output directory", "dist")
  .option("--style <name>", "style name")
  .option("--icon-library <name>", "icon library")
  .option("--menu-color <name>", "menu color")
  .option("--schema <url>", "registry item schema URL")
  .action(async (registryArg: string, options: BuildOptions) => {
    try {
      const cwd = process.cwd()
      const registryPath = resolvePath(cwd, registryArg)
      const { registry, items } = await loadRegistry(registryPath)
      const outputDir = resolvePath(cwd, options.output ?? "dist")
      const transformConfig = getTransformConfig(items, options)
      const project = new Project({ useInMemoryFileSystem: true })

      await fs.mkdir(outputDir, { recursive: true })

      for (const item of items) {
        const payload = await buildRegistryItem(
          cwd,
          project,
          item,
          transformConfig,
          options.schema
        )
        const outputPath = path.join(outputDir, `${item.name}.json`)
        await fs.writeFile(outputPath, JSON.stringify(payload, null, 2))
      }

      if (registry) {
        const registryOutput = { ...registry, items }
        await fs.writeFile(
          path.join(outputDir, "registry.json"),
          JSON.stringify(registryOutput, null, 2)
        )
      }
    } catch (error) {
      console.error((error as Error).message)
      process.exit(1)
    }
  })

function resolvePath(cwd: string, value: string) {
  return path.isAbsolute(value) ? value : path.resolve(cwd, value)
}

async function loadRegistry(registryPath: string): Promise<RegistryPayload> {
  const raw = await fs.readFile(registryPath, "utf8")
  const parsed = JSON.parse(raw) as unknown

  if (Array.isArray(parsed)) {
    return {
      items: registryIndexSchema.parse(parsed)
    }
  }

  const registry = registrySchema.parse(parsed)
  return {
    registry,
    items: registry.items
  }
}

function getTransformConfig(items: RegistryItem[], options: BuildOptions) {
  const config: TransformConfig = {
    style: options.style,
    iconLibrary: options.iconLibrary,
    menuColor: options.menuColor
  }

  const baseItem = items.find(
    (item): item is RegistryBaseItem => item.type === "registry:base"
  )

  if (baseItem?.config) {
    config.style ??= baseItem.config.style
    config.iconLibrary ??= baseItem.config.iconLibrary
    config.menuColor ??= baseItem.config.menuColor
  }

  return config
}

async function buildRegistryItem(
  cwd: string,
  project: Project,
  item: RegistryItem,
  config: TransformConfig,
  schemaOverride?: string
) {
  const payload: Record<string, unknown> = { ...item }
  const schemaValue = schemaOverride ?? DEFAULT_ITEM_SCHEMA

  if (!payload.$schema && schemaValue) {
    payload.$schema = schemaValue
  }

  if (item.files) {
    payload.files = await Promise.all(
      item.files.map(async (file) => {
        const sourcePath = resolvePath(cwd, file.path)
        const raw = file.content ?? (await fs.readFile(sourcePath, "utf8"))
        const content = isSourceFile(file.path)
          ? await transformSource(project, file.path, raw, config)
          : raw

        return {
          ...file,
          content
        }
      })
    )
  }

  return payload
}

async function transformSource(
  project: Project,
  filename: string,
  raw: string,
  config: TransformConfig
) {
  const sourceFile = project.createSourceFile(filename, raw, {
    overwrite: true
  })
  let next = await transformRender({ filename, raw, config, sourceFile })
  next = await transformMenu({ filename, raw, config, sourceFile: next })
  next = await transformIcons({ filename, raw, config, sourceFile: next })
  return next.getFullText()
}

function isSourceFile(filePath: string) {
  const ext = path.extname(filePath).toLowerCase()
  return ext === ".ts" || ext === ".tsx" || ext === ".js" || ext === ".jsx"
}
