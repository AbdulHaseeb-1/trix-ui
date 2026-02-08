import type { InitConfig, ProjectInfo } from "./types.js";
/**
 * Print a quick, human-readable summary of the detected project.
 *
 * This is shown before any files are written so users can sanity-check the
 * detected framework/router layout.
 */
export declare function displayProjectInfo(projectInfo: ProjectInfo): void;
/**
 * Print the final "you're ready" message and a few follow-up steps.
 */
export declare function displaySuccessMessage(projectInfo: ProjectInfo, config: InitConfig): void;
