export function normalizeNames(names: string[]): string[] {
  const unique = new Set<string>()
  const normalized: string[] = []

  for (const name of names) {
    const trimmed = name.trim()
    if (!trimmed || unique.has(trimmed)) {
      continue
    }

    unique.add(trimmed)
    normalized.push(trimmed)
  }

  return normalized
}
