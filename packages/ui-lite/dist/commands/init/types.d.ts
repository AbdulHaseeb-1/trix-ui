import type { TrixUIConfig } from "../../lib/config.js";
export type Framework = "next" | "react" | "vite" | "unknown";
export type PackageManager = "npm" | "yarn" | "pnpm" | "bun";
export interface InitOptions {
    force?: boolean;
    barrel?: boolean;
    cwd?: string;
    yes?: boolean;
    silent?: boolean;
}
export interface ProjectInfo {
    framework: Framework;
    typescript: boolean;
    tailwind: boolean;
    packageManager: PackageManager;
    srcDir: boolean;
    appDir: boolean;
    pagesDir: boolean;
    hasComponents: boolean;
}
export interface ValidationResult {
    valid: boolean;
    errors: string[];
    warnings: string[];
}
export interface DependencyInstallation {
    required: string[];
    devDependencies: string[];
    missing: string[];
}
export interface InitConfig extends TrixUIConfig {
    typescript: boolean;
    framework: Framework;
}
