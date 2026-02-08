import fs from "node:fs/promises"

/**
 * Check whether a path exists and is a directory.
 *
 * This is used by the init CLI to fail fast on obvious path issues without
 * surfacing low-level `fs.stat` errors to users.
 */
export async function directoryExists(dir: string): Promise<boolean> {
  try {
    const stat = await fs.stat(dir)
    return stat.isDirectory()
  } catch {
    return false
  }
}
