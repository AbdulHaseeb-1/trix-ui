import type { InitConfig, InitOptions, ProjectInfo } from "./types.js";
export declare function setupTailwind(cwd: string, projectInfo: ProjectInfo, options: InitOptions): Promise<void>;
export declare function setupGlobalStyles(cwd: string, config: InitConfig, options: InitOptions): Promise<void>;
