import { detect } from "@antfu/ni"

export async function detectPackageManager(cwd: string): Promise<string> {
  return (await detect({ cwd })) || "npm"
}
