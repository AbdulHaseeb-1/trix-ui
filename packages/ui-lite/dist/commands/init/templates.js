import path from "node:path";
import { copyFileSafe, writeFileSafe } from "../../lib/fs.js";
import { getTemplatePath } from "../../lib/paths.js";
/**
 * Copy init templates into the target project.
 *
 * Today this is intentionally narrow (a small utilities file), but it keeps the
 * path/extension logic in one place as the template set grows.
 */
export async function copyTemplateFiles(cwd, config, projectInfo, force) {
    const ext = projectInfo.typescript ? "ts" : "js";
    await copyFileSafe(getTemplatePath(`lib/utils.${ext}`), path.resolve(cwd, config.paths.utils), force);
}
/**
 * Create (or overwrite) a simple `components/ui` barrel file.
 *
 * The barrel is optional and controlled by init options; this helper just writes
 * the file once the decision has been made.
 */
export async function createBarrelFile(cwd, config, projectInfo) {
    const ext = projectInfo.typescript ? "ts" : "js";
    const barrelPath = path.resolve(cwd, config.paths.components, `index.${ext}`);
    const content = `// Auto-generated barrel file
// This file exports all components from this directory
`;
    await writeFileSafe(barrelPath, content, true);
}
//# sourceMappingURL=templates.js.map