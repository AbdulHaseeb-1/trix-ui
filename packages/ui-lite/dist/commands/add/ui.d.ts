import type { AddOptions, DependencyAnalysis, InstallationResult } from "./types.js";
export declare function displayInstallationPlan(analysis: DependencyAnalysis, options: AddOptions): void;
export declare function displayManualInstallInstructions(dependencies: Set<string>, cwd: string): Promise<void>;
export declare function displayResults(result: InstallationResult, options: AddOptions): void;
