import type { InitConfig, InitOptions, ProjectInfo } from "./types.js";
/**
 * Ensure the expected `trix-ui` project structure exists on disk.
 *
 * Init is responsible for creating the directories and baseline files that other
 * commands (notably `ui doctor` and `ui add`) assume are present.
 */
export declare function ensureInitProjectFiles(cwd: string, config: InitConfig, projectInfo: ProjectInfo, options: InitOptions): Promise<void>;
