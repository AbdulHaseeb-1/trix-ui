import { vi } from "vitest";
export const loadBundledRegistry = vi.fn();
export const loadRegistry = vi.fn();
export const getRegistrySections = vi.fn();
export const getRegistryWrappers = vi.fn();
export const getRegistryComposites = vi.fn();
export const configExists = vi.fn();
export const loadConfig = vi.fn();
vi.mock("../../lib/registry.js", () => ({
    loadRegistry,
    loadBundledRegistry,
    getRegistrySections,
    getRegistryWrappers,
    getRegistryComposites
}));
vi.mock("../../lib/config.js", () => ({
    configExists,
    loadConfig
}));
//# sourceMappingURL=list.mocks.js.map