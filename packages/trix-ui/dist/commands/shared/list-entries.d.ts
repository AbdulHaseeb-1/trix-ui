import type { RegistryItem } from "../../lib/registry.js";
export interface ListEntriesOptions {
    entries: RegistryItem[];
    emptyMessage?: string;
}
export declare function listEntries(options: ListEntriesOptions): void;
