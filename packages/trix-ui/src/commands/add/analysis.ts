import type { Lockfile } from "../../lib/lockfile.js"
import type { RegistryIndex, RegistryItem } from "../../lib/registry.js"
import type { DependencyAnalysis } from "./types.js"
import { createComponentMap } from "./registry.js"

function collectLocalDependencies(entry: RegistryItem): string[] {
  return entry.dependencies?.local ?? []
}

function collectNpmDependencies(entry: RegistryItem): string[] {
  return entry.dependencies?.npm ?? []
}

export function analyzeDependencies(
  components: string[],
  registry: RegistryIndex,
  lockfile: Lockfile
): DependencyAnalysis {
  const componentMap = createComponentMap(registry)
  const allComponents = new Set<string>(components)
  const dependencies = new Set<string>()
  const npmDependencies = new Set<string>()
  const missingDependencies = new Set<string>()

  const visited = new Set<string>()

  const resolveDependencies = (componentName: string): void => {
    if (visited.has(componentName)) {
      return
    }
    visited.add(componentName)

    const entry = componentMap.get(componentName)
    if (!entry) {
      missingDependencies.add(componentName)
      allComponents.delete(componentName)
      dependencies.delete(componentName)
      return
    }

    for (const dep of collectLocalDependencies(entry)) {
      if (!allComponents.has(dep)) {
        allComponents.add(dep)
        dependencies.add(dep)
      }
      resolveDependencies(dep)
    }

    for (const dep of collectNpmDependencies(entry)) {
      npmDependencies.add(dep)
    }
  }

  for (const component of components) {
    resolveDependencies(component)
  }

  const conflicts: string[] = []
  for (const component of allComponents) {
    if (lockfile.components[component]) {
      conflicts.push(component)
    }
  }

  const totalToInstall = Math.max(0, allComponents.size - conflicts.length)

  return {
    components: Array.from(allComponents),
    dependencies,
    npmDependencies,
    conflicts,
    totalToInstall,
    missingDependencies: Array.from(missingDependencies).sort()
  }
}
