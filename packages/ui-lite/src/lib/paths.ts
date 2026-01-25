import path from "node:path"
import { fileURLToPath } from "node:url"

export function toPosix(filePath: string): string {
  return filePath.split(path.sep).join("/")
}

export function fromPosix(posixPath: string): string {
  return posixPath.split("/").join(path.sep)
}

export function getBundledRegistryPath(): string {
  return fileURLToPath(new URL("../../registry/index.json", import.meta.url))
}

export function getBundledTemplatesPath(): string {
  return fileURLToPath(new URL("../../templates", import.meta.url))
}

export function resolveTemplatePath(
  relativePath: string,
  templateRoot: string
): string {
  const normalized = relativePath.replace(/^[\\/]+/, "")
  return path.resolve(templateRoot, normalized)
}

export function getTemplatePath(relativePath: string): string {
  return resolveTemplatePath(relativePath, getBundledTemplatesPath())
}

export function resolveTargetPath(
  cwd: string,
  target: string,
  paths: {
    components: string
    sections: string
    wrappers: string
    composites: string
    utils: string
    styles: string
  }
): string {
  const resolved = target
    .replace("{{components}}", paths.components)
    .replace("{{sections}}", paths.sections)
    .replace("{{wrappers}}", paths.wrappers)
    .replace("{{composites}}", paths.composites)
    .replace("{{lib}}", paths.utils)
    .replace("{{styles}}", paths.styles)

  return path.resolve(cwd, resolved)
}
