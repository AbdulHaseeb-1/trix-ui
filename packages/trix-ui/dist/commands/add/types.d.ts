import type { TrixUIConfig } from "../../lib/config.js";
import type { RegistryItem } from "../../lib/registry.js";
export interface AddOptions {
    force?: boolean;
    yes?: boolean;
    silent?: boolean;
    skipDeps?: boolean;
    cwd?: string;
}
export interface InstallationResult {
    installed: string[];
    skipped: string[];
    failed: string[];
    npmDependencies: Set<string>;
    conflicts: string[];
}
export interface ComponentValidation {
    valid: string[];
    invalid: string[];
    suggestions: string[];
}
export interface DependencyAnalysis {
    components: string[];
    dependencies: Set<string>;
    npmDependencies: Set<string>;
    conflicts: string[];
    totalToInstall: number;
    missingDependencies: string[];
}
export type AddConfig = TrixUIConfig & {
    typescript?: boolean;
};
export type ComponentMap = Map<string, RegistryItem>;
