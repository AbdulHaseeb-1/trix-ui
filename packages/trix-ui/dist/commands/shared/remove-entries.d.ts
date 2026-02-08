import type { TrixUIConfig } from "../../lib/config.js";
import type { LockfileComponent } from "../../lib/lockfile.js";
import type { RegistryItem } from "../../lib/registry.js";
export interface RemoveEntriesOptions {
    cwd: string;
    config: TrixUIConfig;
    registryEntries: RegistryItem[];
    lockEntries: Record<string, LockfileComponent>;
    names: string[];
    force: boolean;
}
export interface RemoveEntriesResult {
    removed: string[];
    skipped: string[];
}
export declare function removeEntries(options: RemoveEntriesOptions): Promise<RemoveEntriesResult>;
