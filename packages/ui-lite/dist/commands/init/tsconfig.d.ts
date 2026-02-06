import type { ProjectInfo } from "./types.js";
/**
 * Validate TypeScript path aliases across the project's relevant tsconfig files.
 *
 * For Vite projects, we validate `tsconfig.json` plus `tsconfig.app.json` (when present),
 * matching the common Vite/shadcn split-config setup.
 *
 * For other projects using TS references, we validate each referenced app config.
 */
export declare function setupTypeScriptPaths(cwd: string, projectInfo: ProjectInfo): Promise<void>;
/**
 * Validate `jsconfig.json` path aliases for non-TypeScript projects.
 */
export declare function setupJavaScriptPaths(cwd: string, projectInfo: ProjectInfo): Promise<void>;
