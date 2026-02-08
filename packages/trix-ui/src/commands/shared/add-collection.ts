import chalk from "chalk"
import prompts from "prompts"
import type { Ora } from "ora"

import { installRegistryEntries } from "../../lib/install.js"
import { logger } from "../../lib/logger.js"
import type { Lockfile, LockfileComponent } from "../../lib/lockfile.js"
import type { RegistryIndex, RegistryItem } from "../../lib/registry.js"
import { analyzeDependencies } from "../add/analysis.js"
import type { AddConfig, AddOptions } from "../add/types.js"
import { normalizeNames } from "./name-utils.js"

export interface EntryValidation {
  valid: string[]
  invalid: string[]
  suggestions: string[]
}

export interface EntryDependencyAnalysis {
  entries: string[]
  componentDependencies: string[]
  npmDependencies: Set<string>
  conflicts: string[]
  totalTargets: number
  totalToInstall: number
  missingDependencies: string[]
}

export interface EntryInstallResult {
  installed: string[]
  skipped: string[]
  failed: string[]
  npmDependencies: Set<string>
}

export interface CollectionInstallResult {
  entries: EntryInstallResult
  dependencies: EntryInstallResult
  npmDependencies: Set<string>
  conflicts: string[]
}

export interface EntryLabels {
  entrySingular: string
  entryPlural: string
}

function capitalize(value: string): string {
  if (value.length === 0) {
    return value
  }

  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function normalizeEntryNames(names: string[]): string[] {
  return normalizeNames(names)
}

export function getEntryNames(entries: RegistryItem[]): string[] {
  return entries.map((entry) => entry.name)
}

export function createEntryMap(
  entries: RegistryItem[]
): Map<string, RegistryItem> {
  return new Map(entries.map((entry) => [entry.name, entry]))
}

export function validateEntries(
  names: string[],
  entries: RegistryItem[]
): EntryValidation {
  const valid: string[] = []
  const invalid: string[] = []
  const suggestions: string[] = []

  const entryMap = createEntryMap(entries)
  const available = getEntryNames(entries)

  for (const name of names) {
    const trimmed = name.trim()
    if (!trimmed) {
      continue
    }

    if (entryMap.has(trimmed)) {
      valid.push(trimmed)
      continue
    }

    invalid.push(trimmed)

    const lower = trimmed.toLowerCase()
    const similar = available.filter((entryName) => {
      const candidate = entryName.toLowerCase()
      return candidate.includes(lower) || lower.includes(candidate)
    })
    suggestions.push(...similar)
  }

  return {
    valid,
    invalid,
    suggestions: [...new Set(suggestions)]
  }
}

export function analyzeEntryDependencies(
  names: string[],
  entries: RegistryItem[],
  registry: RegistryIndex,
  lockfile: Lockfile,
  lockKey: "sections" | "wrappers" | "composites"
): EntryDependencyAnalysis {
  const entryMap = createEntryMap(entries)
  const componentDependencies = new Set<string>()
  const npmDependencies = new Set<string>()

  for (const entryName of names) {
    const entry = entryMap.get(entryName)
    entry?.dependencies?.local?.forEach((dep) =>
      componentDependencies.add(dep)
    )
    entry?.dependencies?.npm?.forEach((dep) => npmDependencies.add(dep))
  }

  const componentDependencyList = Array.from(componentDependencies)
  const componentAnalysis =
    componentDependencyList.length > 0
      ? analyzeDependencies(componentDependencyList, registry, lockfile)
      : {
          components: [],
          dependencies: new Set<string>(),
          npmDependencies: new Set<string>(),
          conflicts: [],
          totalToInstall: 0,
          missingDependencies: []
        }

  componentAnalysis.npmDependencies.forEach((dep) => npmDependencies.add(dep))

  const entryConflicts = names.filter((entryName) => lockfile[lockKey][entryName])
  const componentConflicts = componentAnalysis.conflicts

  const conflicts = new Set<string>([
    ...entryConflicts,
    ...componentConflicts
  ])

  const totalTargets = names.length + componentAnalysis.components.length
  const totalToInstall = Math.max(0, totalTargets - conflicts.size)

  return {
    entries: names,
    componentDependencies: componentAnalysis.components,
    npmDependencies,
    conflicts: Array.from(conflicts),
    totalTargets,
    totalToInstall,
    missingDependencies: componentAnalysis.missingDependencies
  }
}

export async function confirmOverwrite(
  entryPlural: string
): Promise<boolean> {
  const { overwrite } = await prompts({
    type: "confirm",
    name: "overwrite",
    message: `Overwrite existing ${entryPlural}?`,
    initial: false
  })

  return overwrite
}

export function displayInstallationPlan(
  analysis: EntryDependencyAnalysis,
  options: AddOptions,
  labels: EntryLabels
): void {
  const entryLabel = capitalize(labels.entryPlural)

  console.log("\n" + chalk.bold("Installation Plan:"))
  console.log(chalk.gray("\u00c4".repeat(50)))

  console.log(
    `${chalk.cyan(`${entryLabel} to install:`)} ${chalk.white(analysis.entries.length)}`
  )

  if (analysis.componentDependencies.length > 0) {
    console.log(
      `${chalk.cyan("Component dependencies:")} ${chalk.white(analysis.componentDependencies.length)}`
    )
    console.log(
      chalk.gray(`  ${analysis.componentDependencies.join(", ")}`)
    )
  }

  if (analysis.npmDependencies.size > 0) {
    console.log(
      `${chalk.cyan("NPM packages required:")} ${chalk.white(analysis.npmDependencies.size)}`
    )
    console.log(
      chalk.gray(`  ${Array.from(analysis.npmDependencies).join(", ")}`)
    )
  }

  if (analysis.missingDependencies.length > 0) {
    console.log(
      `${chalk.red("Missing registry dependencies:")} ${chalk.white(analysis.missingDependencies.length)}`
    )
    console.log(
      chalk.gray(`  ${analysis.missingDependencies.join(", ")}`)
    )
  }

  if (analysis.conflicts.length > 0 && !options.force) {
    console.log(
      `${chalk.yellow("Conflicts detected:")} ${chalk.white(analysis.conflicts.length)}`
    )
    console.log(chalk.gray(`  ${analysis.conflicts.join(", ")}`))
  }

  console.log(chalk.gray("\u00c4".repeat(50)) + "\n")
}

export function displayResults(
  result: CollectionInstallResult,
  options: AddOptions,
  labels: EntryLabels
): void {
  const { dependencies, entries } = result

  console.log("\n" + chalk.bold("Installation Results:"))
  console.log(chalk.gray("\u00c4".repeat(50)))

  if (dependencies.installed.length > 0) {
    console.log(
      chalk.green(
        `\u00fb Installed component dependencies (${dependencies.installed.length}):`
      )
    )
    dependencies.installed.forEach((name) =>
      console.log(chalk.gray(`  \u0007 ${name}`))
    )
  }

  if (dependencies.skipped.length > 0 && !options.force) {
    console.log(
      chalk.yellow(
        `? Skipped component dependencies (${dependencies.skipped.length}):`
      )
    )
    dependencies.skipped.forEach((name) =>
      console.log(chalk.gray(`  \u0007 ${name} (already exists)`))
    )
  }

  if (dependencies.failed.length > 0) {
    console.log(
      chalk.red(`? Failed component dependencies (${dependencies.failed.length}):`)
    )
    dependencies.failed.forEach((name) =>
      console.log(chalk.gray(`  \u0007 ${name}`))
    )
  }

  if (entries.installed.length > 0) {
    console.log(
      chalk.green(
        `\u00fb Installed ${labels.entryPlural} (${entries.installed.length}):`
      )
    )
    entries.installed.forEach((name) =>
      console.log(chalk.gray(`  \u0007 ${name}`))
    )
  }

  if (entries.skipped.length > 0 && !options.force) {
    console.log(
      chalk.yellow(`? Skipped ${labels.entryPlural} (${entries.skipped.length}):`)
    )
    entries.skipped.forEach((name) =>
      console.log(chalk.gray(`  \u0007 ${name} (already exists)`))
    )
  }

  if (entries.failed.length > 0) {
    console.log(
      chalk.red(`? Failed ${labels.entryPlural} (${entries.failed.length}):`)
    )
    entries.failed.forEach((name) =>
      console.log(chalk.gray(`  \u0007 ${name}`))
    )
  }

  console.log(chalk.gray("\u00c4".repeat(50)))

  if (entries.installed.length > 0) {
    const label =
      entries.installed.length === 1 ? labels.entrySingular : labels.entryPlural
    console.log(
      chalk.green.bold(
        `\n\u00fb Successfully installed ${entries.installed.length} ${label}!`
      )
    )
  }

  console.log()
}

export async function installEntries(
  entries: RegistryItem[],
  names: string[],
  lockEntries: Record<string, LockfileComponent>,
  options: {
    cwd: string
    config: AddConfig
    force: boolean
    spinner: Ora | null
    itemLabel: string
  }
): Promise<EntryInstallResult> {
  const installed: string[] = []
  const skipped: string[] = []
  const failed: string[] = []
  const npmDependencies = new Set<string>()

  let currentIndex = 0
  const total = names.length

  for (const name of names) {
    currentIndex += 1

    try {
      if (options.spinner) {
        options.spinner.text = `Installing ${name} (${currentIndex}/${total})...`
      }

      const result = await installRegistryEntries({
        cwd: options.cwd,
        config: options.config,
        entries,
        names: [name],
        lockEntries,
        force: options.force,
        itemLabel: options.itemLabel
      })

      if (result.installed.length > 0) {
        installed.push(...result.installed)
      }

      if (result.skipped.length > 0) {
        skipped.push(...result.skipped)
      }

      result.npmDependencies.forEach((dep) => npmDependencies.add(dep))
    } catch (error) {
      failed.push(name)
      logger.error(
        `Failed to install ${options.itemLabel} ${name}: ${(error as Error).message}`
      )
    }
  }

  return {
    installed,
    skipped,
    failed,
    npmDependencies
  }
}

export function createEmptyResult(): EntryInstallResult {
  return {
    installed: [],
    skipped: [],
    failed: [],
    npmDependencies: new Set<string>()
  }
}
