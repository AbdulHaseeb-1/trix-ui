import path from "node:path"

import type { TrixUIConfig } from "./config.js"
import { copyFileSafe, fileExists } from "./fs.js"
import { type LockfileComponent } from "./lockfile.js"
import { resolveTargetPath, resolveTemplatePath, toPosix } from "./paths.js"
import { resolveRegistrySource, type RegistryItem } from "./registry.js"

export type InstallSummary = {
  installed: string[]
  skipped: string[]
  npmDependencies: Set<string>
}

type InstallOptions = {
  cwd: string
  config: TrixUIConfig
  entries: RegistryItem[]
  names: string[]
  lockEntries: Record<string, LockfileComponent>
  force: boolean
  itemLabel: string
}

export async function installRegistryEntries(
  options: InstallOptions
): Promise<InstallSummary> {
  const { cwd, config, entries, names, lockEntries, force, itemLabel } = options
  const installed: string[] = []
  const skipped: string[] = []
  const npmDependencies = new Set<string>()

  const { templatesPath } = resolveRegistrySource(config, cwd)
  const unique = [...new Set(names.map((name) => name.trim()))].filter(Boolean)
  const entryMap = new Map(entries.map((entry) => [entry.name, entry]))
  const missing = unique.filter((name) => !entryMap.has(name))

  if (missing.length) {
    throw new Error(`Unknown ${itemLabel}: ${missing.join(", ")}`)
  }

  for (const name of unique) {
    const entry = entryMap.get(name)
    if (!entry) {
      continue
    }

    if (lockEntries[name] && !force) {
      skipped.push(name)
      continue
    }

    const targetFiles = entry.files.map((file) =>
      resolveTargetPath(cwd, file.target, config.paths)
    )

    if (!force) {
      const alreadyExists = await Promise.all(
        targetFiles.map((target) => fileExists(target))
      )

      if (alreadyExists.some(Boolean)) {
        skipped.push(name)
        continue
      }
    }

    for (const file of entry.files) {
      const source = resolveTemplatePath(file.source, templatesPath)
      const target = resolveTargetPath(cwd, file.target, config.paths)
      await copyFileSafe(source, target, Boolean(force))
    }

    lockEntries[name] = {
      version: "1",
      files: normalizeLockFiles(cwd, targetFiles),
      dependencies: entry.dependencies?.local,
      installedAt: new Date().toISOString()
    }

    entry.dependencies?.npm?.forEach((dep) => npmDependencies.add(dep))
    installed.push(name)
  }

  return { installed, skipped, npmDependencies }
}

function normalizeLockFiles(cwd: string, files: string[]): string[] {
  return files.map((filePath) => {
    const relativePath = path.relative(cwd, filePath)
    return toPosix(relativePath)
  })
}
