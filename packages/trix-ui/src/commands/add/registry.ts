import type { RegistryIndex, RegistryItem } from "../../lib/registry.js"
import type { ComponentMap } from "./types.js"

export function getComponentNames(registry: RegistryIndex): string[] {
  return registry.components.map((component) => component.name)
}

export function createComponentMap(registry: RegistryIndex): ComponentMap {
  return new Map<string, RegistryItem>(
    registry.components.map((component) => [component.name, component])
  )
}
