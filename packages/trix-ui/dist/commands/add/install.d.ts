import type { Ora } from "ora";
import type { Lockfile } from "../../lib/lockfile.js";
import type { RegistryIndex } from "../../lib/registry.js";
import type { AddConfig, InstallationResult } from "./types.js";
export interface InstallComponentsOptions {
    cwd: string;
    config: AddConfig;
    registry: RegistryIndex;
    lockfile: Lockfile;
    components: string[];
    conflicts: string[];
    force: boolean;
    spinner: Ora | null;
}
export declare function installComponents(options: InstallComponentsOptions): Promise<InstallationResult>;
export interface UpdateBarrelFileOptions {
    cwd: string;
    config: AddConfig;
    lockfile: Lockfile;
}
export declare function updateBarrelFile(options: UpdateBarrelFileOptions): Promise<void>;
export interface InstallNpmDependenciesOptions {
    cwd: string;
    dependencies: Set<string>;
    spinner: Ora | null;
}
export declare function installNpmDependencies(options: InstallNpmDependenciesOptions): Promise<void>;
