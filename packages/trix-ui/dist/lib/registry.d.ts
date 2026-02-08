import type { TrixUIConfig } from "./config.js";
export type RegistryFile = {
    source: string;
    target: string;
};
export type RegistryDependencies = {
    npm?: string[];
    local?: string[];
};
export type RegistryItem = {
    name: string;
    description: string;
    files: RegistryFile[];
    dependencies?: RegistryDependencies;
    tailwindPluginsNeeded?: string[];
    notes?: string;
};
export type RegistryIndex = {
    version: number;
    components: RegistryItem[];
    sections?: RegistryItem[];
    wrappers?: RegistryItem[];
    composites?: RegistryItem[];
};
export type ResolvedRegistrySource = {
    type: "bundled" | "local";
    registryPath: string;
    templatesPath: string;
};
export declare function resolveRegistrySource(config: TrixUIConfig, cwd: string): ResolvedRegistrySource;
export declare function loadRegistry(config: TrixUIConfig, cwd: string): Promise<RegistryIndex>;
export declare function loadBundledRegistry(): Promise<RegistryIndex>;
export declare function getRegistrySections(registry: RegistryIndex): RegistryItem[];
export declare function getRegistryWrappers(registry: RegistryIndex): RegistryItem[];
export declare function getRegistryComposites(registry: RegistryIndex): RegistryItem[];
