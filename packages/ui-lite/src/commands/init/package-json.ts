import path from "node:path"

import { readFile } from "../../lib/fs.js"

export type PackageJson = {
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  type?: string
}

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

export function collectDependencies(
  packageJson: PackageJson
): Record<string, string> {
  return {
    ...packageJson.dependencies,
    ...packageJson.devDependencies
  }
}
