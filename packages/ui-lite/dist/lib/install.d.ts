import type { TrixUIConfig } from "./config.js";
import { type LockfileComponent } from "./lockfile.js";
import { type RegistryItem } from "./registry.js";
export type InstallSummary = {
    installed: string[];
    skipped: string[];
    npmDependencies: Set<string>;
};
type InstallOptions = {
    cwd: string;
    config: TrixUIConfig;
    entries: RegistryItem[];
    names: string[];
    lockEntries: Record<string, LockfileComponent>;
    force: boolean;
    itemLabel: string;
};
export declare function installRegistryEntries(options: InstallOptions): Promise<InstallSummary>;
export {};
