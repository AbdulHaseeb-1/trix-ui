import type { InitConfig, ProjectInfo } from "./types.js";
/**
 * Copy init templates into the target project.
 *
 * Today this is intentionally narrow (a small utilities file), but it keeps the
 * path/extension logic in one place as the template set grows.
 */
export declare function copyTemplateFiles(cwd: string, config: InitConfig, projectInfo: ProjectInfo, force: boolean): Promise<void>;
/**
 * Create (or overwrite) a simple `components/ui` barrel file.
 *
 * The barrel is optional and controlled by init options; this helper just writes
 * the file once the decision has been made.
 */
export declare function createBarrelFile(cwd: string, config: InitConfig, projectInfo: ProjectInfo): Promise<void>;
