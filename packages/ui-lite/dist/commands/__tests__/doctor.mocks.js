import { vi } from "vitest";
export const loadConfig = vi.fn();
export const getConfigPath = vi.fn();
export const fileExists = vi.fn();
export const lockfileExists = vi.fn();
export const loadRegistry = vi.fn();
vi.mock("../../lib/config.js", () => ({
    loadConfig,
    getConfigPath
}));
vi.mock("../../lib/fs.js", () => ({
    fileExists
}));
vi.mock("../../lib/lockfile.js", () => ({
    lockfileExists
}));
vi.mock("../../lib/registry.js", () => ({
    loadRegistry
}));
//# sourceMappingURL=doctor.mocks.js.map