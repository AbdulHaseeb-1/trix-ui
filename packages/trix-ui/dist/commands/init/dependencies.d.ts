import type { Ora } from "ora";
import type { DependencyInstallation, ProjectInfo } from "./types.js";
/**
 * Determine which packages init expects and which are missing from the project.
 *
 * The list is intentionally small and framework-aware (e.g. Vite gets
 * `vite-tsconfig-paths`; projects without Tailwind get Tailwind + PostCSS).
 */
export declare function checkDependencies(cwd: string, projectInfo: ProjectInfo): Promise<DependencyInstallation>;
/**
 * Ask the user whether missing dependencies should be installed.
 *
 * `--yes` callers should skip this and install automatically.
 */
export declare function confirmInstallation(dependencies: DependencyInstallation): Promise<boolean>;
/**
 * Install missing runtime and dev dependencies with the project's package manager.
 *
 * Uses the shared spinner (when provided) for consistent CLI output. Throws if
 * the install command fails so the caller can exit with a clear status code.
 */
export declare function installDependencies(cwd: string, projectInfo: ProjectInfo, dependencies: DependencyInstallation, spinner: Ora | null): Promise<void>;
