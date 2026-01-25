import type { RegistryItem } from "../../lib/registry.js"

export interface ListEntriesOptions {
  entries: RegistryItem[]
  emptyMessage?: string
}

export function listEntries(options: ListEntriesOptions): void {
  const { entries, emptyMessage } = options

  if (entries.length === 0) {
    if (emptyMessage) {
      console.log(emptyMessage)
    }
    return
  }

  for (const entry of entries) {
    console.log(`${entry.name} - ${entry.description}`)
  }
}
