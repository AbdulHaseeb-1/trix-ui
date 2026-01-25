import type { Ora } from "ora";
import type { DependencyInstallation, ProjectInfo } from "./types.js";
export declare function checkDependencies(cwd: string, projectInfo: ProjectInfo): Promise<DependencyInstallation>;
export declare function confirmInstallation(dependencies: DependencyInstallation): Promise<boolean>;
export declare function installDependencies(cwd: string, projectInfo: ProjectInfo, dependencies: DependencyInstallation, spinner: Ora | null): Promise<void>;
