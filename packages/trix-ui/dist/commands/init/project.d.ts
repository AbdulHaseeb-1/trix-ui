import type { ProjectInfo, ValidationResult } from "./types.js";
/**
 * Infer the project's shape (framework, TS, Tailwind, common directories) from `cwd`.
 *
 * The result drives init decisions like which config templates to write and where
 * to place `globals.css`.
 */
export declare function detectProject(cwd: string): Promise<ProjectInfo>;
/**
 * Validate that the project is compatible with `trix-ui init`.
 *
 * Returns hard errors for missing requirements (React/ReactDOM) and softer
 * warnings for common footguns (missing TS types, mixed Next.js routers).
 */
export declare function validateProject(cwd: string, projectInfo: ProjectInfo): Promise<ValidationResult>;
