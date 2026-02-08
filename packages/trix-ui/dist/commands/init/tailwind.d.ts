import type { InitConfig, InitOptions, ProjectInfo } from "./types.js";
/**
 * Ensure Tailwind + PostCSS config files exist for the target project.
 *
 * Existing configs are respected unless `--force` is used.
 */
export declare function setupTailwind(cwd: string, projectInfo: ProjectInfo, options: InitOptions): Promise<void>;
/**
 * Write the global CSS variables file referenced by the init config.
 *
 * If the file already contains common variable names and `--force` isn't set,
 * we leave it untouched.
 */
export declare function setupGlobalStyles(cwd: string, config: InitConfig, options: InitOptions): Promise<void>;
