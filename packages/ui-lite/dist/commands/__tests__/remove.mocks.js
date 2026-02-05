import { vi } from "vitest";
export const loadConfig = vi.fn();
export const loadLockfile = vi.fn();
export const saveLockfile = vi.fn();
export const loadRegistry = vi.fn();
export const getRegistryComposites = vi.fn();
export const getRegistrySections = vi.fn();
export const getRegistryWrappers = vi.fn();
export const removeEntries = vi.fn();
vi.mock("../../lib/config.js", () => ({
    loadConfig
}));
vi.mock("../../lib/lockfile.js", () => ({
    loadLockfile,
    saveLockfile
}));
vi.mock("../../lib/registry.js", () => ({
    loadRegistry,
    getRegistryComposites,
    getRegistrySections,
    getRegistryWrappers
}));
vi.mock("../shared/remove-entries.js", () => ({
    removeEntries
}));
//# sourceMappingURL=remove.mocks.js.map