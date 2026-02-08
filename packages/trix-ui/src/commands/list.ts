import path from "node:path"
import chalk from "chalk"
import { Command } from "commander"

import {
  getRegistryComposites,
  getRegistrySections,
  getRegistryWrappers,
  loadBundledRegistry,
  loadRegistry,
  type RegistryItem
} from "../lib/registry.js"
import { configExists, loadConfig } from "../lib/config.js"

type ListType = "components" | "sections" | "wrappers" | "composites" | "all"

function printGroup(title: string, entries: RegistryItem[]): void {
  const count = entries.length
  console.log(
    `${chalk.bold(title)} ${chalk.gray(`(${count})`)}`
  )

  if (count === 0) {
    console.log(chalk.gray("  (none)"))
    return
  }

  for (const entry of entries) {
    console.log(
      `  - ${chalk.cyan(entry.name)} ${chalk.gray("-")} ${entry.description}`
    )
  }
}

export const listCommand = new Command("list")
  .description("List available components, sections, wrappers, and composites in the registry")
  .option(
    "-t, --type <type>",
    "filter by type: components, sections, wrappers, composites, or all",
    "all"
  )
  .option("-c, --cwd <path>", "working directory to load registry config")
  .action(async (options: { type?: string; cwd?: string }) => {
    try {
      const cwd = path.resolve(options.cwd || process.cwd())
      const registry = (await configExists(cwd))
        ? await loadRegistry(await loadConfig(cwd), cwd)
        : await loadBundledRegistry()

      const sections = getRegistrySections(registry)
      const wrappers = getRegistryWrappers(registry)
      const composites = getRegistryComposites(registry)
      const type = String(options.type || "all").toLowerCase()
      const filter = type as ListType

      if (
        filter !== "components" &&
        filter !== "sections" &&
        filter !== "wrappers" &&
        filter !== "composites" &&
        filter !== "all"
      ) {
        console.error(
          `Invalid type: ${type}. Use components, sections, wrappers, composites, or all.`
        )
        process.exit(1)
        return
      }

      console.log(chalk.bold("Registry Catalog"))
      console.log(chalk.gray("--------------------------------------------------"))
      if (filter === "components" || filter === "all") {
        printGroup("Components", registry.components)
        if (filter === "all") {
          console.log()
        }
      }

      if (filter === "sections" || filter === "all") {
        printGroup("Sections", sections)
        if (filter === "all") {
          console.log()
        }
      }

      if (filter === "wrappers" || filter === "all") {
        printGroup("Wrappers", wrappers)
        if (filter === "all") {
          console.log()
        }
      }

      if (filter === "composites" || filter === "all") {
        printGroup("Composites", composites)
      }
    } catch (error) {
      console.error((error as Error).message)
      process.exit(1)
    }
  })
