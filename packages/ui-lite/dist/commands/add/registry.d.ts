import type { RegistryIndex } from "../../lib/registry.js";
import type { ComponentMap } from "./types.js";
export declare function getComponentNames(registry: RegistryIndex): string[];
export declare function createComponentMap(registry: RegistryIndex): ComponentMap;
