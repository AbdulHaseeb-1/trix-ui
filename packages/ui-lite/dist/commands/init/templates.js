import path from "node:path";
import { copyFileSafe, writeFileSafe } from "../../lib/fs.js";
import { getTemplatePath } from "../../lib/paths.js";
export async function copyTemplateFiles(cwd, config, projectInfo, force) {
    const ext = projectInfo.typescript ? "ts" : "js";
    await copyFileSafe(getTemplatePath(`lib/utils.${ext}`), path.resolve(cwd, config.paths.utils), force);
}
export async function createBarrelFile(cwd, config, projectInfo) {
    const ext = projectInfo.typescript ? "ts" : "js";
    const barrelPath = path.resolve(cwd, config.paths.components, `index.${ext}`);
    const content = `// Auto-generated barrel file
// This file exports all components from this directory
`;
    await writeFileSafe(barrelPath, content, true);
}
//# sourceMappingURL=templates.js.map