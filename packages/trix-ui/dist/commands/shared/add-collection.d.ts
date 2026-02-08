import type { Ora } from "ora";
import type { Lockfile, LockfileComponent } from "../../lib/lockfile.js";
import type { RegistryIndex, RegistryItem } from "../../lib/registry.js";
import type { AddConfig, AddOptions } from "../add/types.js";
export interface EntryValidation {
    valid: string[];
    invalid: string[];
    suggestions: string[];
}
export interface EntryDependencyAnalysis {
    entries: string[];
    componentDependencies: string[];
    npmDependencies: Set<string>;
    conflicts: string[];
    totalTargets: number;
    totalToInstall: number;
    missingDependencies: string[];
}
export interface EntryInstallResult {
    installed: string[];
    skipped: string[];
    failed: string[];
    npmDependencies: Set<string>;
}
export interface CollectionInstallResult {
    entries: EntryInstallResult;
    dependencies: EntryInstallResult;
    npmDependencies: Set<string>;
    conflicts: string[];
}
export interface EntryLabels {
    entrySingular: string;
    entryPlural: string;
}
export declare function normalizeEntryNames(names: string[]): string[];
export declare function getEntryNames(entries: RegistryItem[]): string[];
export declare function createEntryMap(entries: RegistryItem[]): Map<string, RegistryItem>;
export declare function validateEntries(names: string[], entries: RegistryItem[]): EntryValidation;
export declare function analyzeEntryDependencies(names: string[], entries: RegistryItem[], registry: RegistryIndex, lockfile: Lockfile, lockKey: "sections" | "wrappers" | "composites"): EntryDependencyAnalysis;
export declare function confirmOverwrite(entryPlural: string): Promise<boolean>;
export declare function displayInstallationPlan(analysis: EntryDependencyAnalysis, options: AddOptions, labels: EntryLabels): void;
export declare function displayResults(result: CollectionInstallResult, options: AddOptions, labels: EntryLabels): void;
export declare function installEntries(entries: RegistryItem[], names: string[], lockEntries: Record<string, LockfileComponent>, options: {
    cwd: string;
    config: AddConfig;
    force: boolean;
    spinner: Ora | null;
    itemLabel: string;
}): Promise<EntryInstallResult>;
export declare function createEmptyResult(): EntryInstallResult;
