import type { ProjectInfo, ValidationResult } from "./types.js";
export declare function detectProject(cwd: string): Promise<ProjectInfo>;
export declare function validateProject(cwd: string, projectInfo: ProjectInfo): Promise<ValidationResult>;
