import path from "node:path"

import { readFile } from "../../lib/fs.js"

export type PackageJson = {
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  type?: string
}

/**
 * Read and parse the project's `package.json` from the given working directory.
 *
 * Throws with a friendlier error message when JSON parsing fails.
 */
export async function readPackageJson(cwd: string): Promise<PackageJson> {
  const packageJsonPath = path.join(cwd, "package.json")
  const raw = await readFile(packageJsonPath)

  try {
    return JSON.parse(raw) as PackageJson
  } catch (error) {
    throw new Error(
      `Failed to parse package.json: ${(error as Error).message}`
    )
  }
}

/**
 * Flatten `dependencies` and `devDependencies` into a single lookup table.
 *
 * This is used for lightweight feature detection (framework, Tailwind, etc.).
 */
export function collectDependencies(
  packageJson: PackageJson
): Record<string, string> {
  return {
    ...packageJson.dependencies,
    ...packageJson.devDependencies
  }
}
