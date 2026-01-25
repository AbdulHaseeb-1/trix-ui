import type { RegistryIndex } from "../../lib/registry.js"
import type { ComponentValidation } from "./types.js"
import { createComponentMap, getComponentNames } from "./registry.js"

export function validateComponents(
  components: string[],
  registry: RegistryIndex
): ComponentValidation {
  const valid: string[] = []
  const invalid: string[] = []
  const suggestions: string[] = []

  const componentMap = createComponentMap(registry)
  const availableComponents = getComponentNames(registry)

  for (const component of components) {
    const trimmed = component.trim()
    if (!trimmed) {
      continue
    }

    if (componentMap.has(trimmed)) {
      valid.push(trimmed)
      continue
    }

    invalid.push(trimmed)

    const lower = trimmed.toLowerCase()
    const similar = availableComponents.filter((name) => {
      const candidate = name.toLowerCase()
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
