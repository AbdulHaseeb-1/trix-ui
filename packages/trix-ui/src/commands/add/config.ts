import path from "node:path"

import type { AddConfig } from "./types.js"

export function inferScriptExtension(config: AddConfig): "ts" | "js" {
  if (config.typescript) {
    return "ts"
  }

  const ext = path.extname(config.paths.utils).toLowerCase()
  if (ext === ".ts" || ext === ".tsx") {
    return "ts"
  }

  return "js"
}
