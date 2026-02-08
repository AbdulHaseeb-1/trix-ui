import type { Lockfile } from "../../lib/lockfile.js";
import type { RegistryIndex } from "../../lib/registry.js";
import type { DependencyAnalysis } from "./types.js";
export declare function analyzeDependencies(components: string[], registry: RegistryIndex, lockfile: Lockfile): DependencyAnalysis;
