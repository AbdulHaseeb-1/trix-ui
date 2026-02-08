import path from "node:path";
import { fileURLToPath } from "node:url";
function assertWithinRoot(resolvedPath, rootPath, label) {
    const relative = path.relative(rootPath, resolvedPath);
    if (relative.startsWith("..") || path.isAbsolute(relative)) {
        throw new Error(`${label} resolves outside of the root directory: ${resolvedPath}`);
    }
}
export function toPosix(filePath) {
    return filePath.split(path.sep).join("/");
}
export function fromPosix(posixPath) {
    return posixPath.split("/").join(path.sep);
}
export function getBundledRegistryPath() {
    return fileURLToPath(new URL("../../registry/index.json", import.meta.url));
}
export function getBundledTemplatesPath() {
    return fileURLToPath(new URL("../../templates", import.meta.url));
}
export function resolveTemplatePath(relativePath, templateRoot) {
    const normalized = relativePath.replace(/^[\\/]+/, "");
    const resolved = path.resolve(templateRoot, normalized);
    assertWithinRoot(resolved, templateRoot, "Template path");
    return resolved;
}
export function getTemplatePath(relativePath) {
    return resolveTemplatePath(relativePath, getBundledTemplatesPath());
}
export function resolveTargetPath(cwd, target, paths) {
    const resolved = target
        .replace("{{components}}", paths.components)
        .replace("{{sections}}", paths.sections)
        .replace("{{wrappers}}", paths.wrappers)
        .replace("{{composites}}", paths.composites)
        .replace("{{lib}}", paths.utils)
        .replace("{{styles}}", paths.styles);
    const resolvedPath = path.resolve(cwd, resolved);
    assertWithinRoot(resolvedPath, cwd, "Target path");
    return resolvedPath;
}
//# sourceMappingURL=paths.js.map