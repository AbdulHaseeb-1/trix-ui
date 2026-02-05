import { vi } from "vitest";
export const directoryExists = vi.fn();
export const loadConfig = vi.fn();
export const loadRegistry = vi.fn();
export const loadLockfile = vi.fn();
export const saveLockfile = vi.fn();
export const getRegistrySections = vi.fn();
export const getRegistryWrappers = vi.fn();
export const getRegistryComposites = vi.fn();
export const analyzeEntryDependencies = vi.fn();
export const confirmOverwrite = vi.fn();
export const createEmptyResult = vi.fn();
export const displayInstallationPlan = vi.fn();
export const displayResults = vi.fn();
export const getEntryNames = vi.fn();
export const installEntries = vi.fn();
export const normalizeEntryNames = vi.fn();
export const validateEntries = vi.fn();
export const ensureProjectFiles = vi.fn();
export const confirmDependencyInstallation = vi.fn();
export const confirmInstallation = vi.fn();
export const displayManualInstallInstructions = vi.fn();
export const installNpmDependencies = vi.fn();
vi.mock("../../lib/fs.js", () => ({
    directoryExists
}));
vi.mock("../../lib/config.js", () => ({
    loadConfig
}));
vi.mock("../../lib/lockfile.js", () => ({
    loadLockfile,
    saveLockfile
}));
vi.mock("../../lib/registry.js", () => ({
    loadRegistry,
    getRegistrySections,
    getRegistryWrappers,
    getRegistryComposites
}));
vi.mock("../shared/add-collection.js", () => ({
    analyzeEntryDependencies,
    confirmOverwrite,
    createEmptyResult,
    displayInstallationPlan,
    displayResults,
    getEntryNames,
    installEntries,
    normalizeEntryNames,
    validateEntries
}));
vi.mock("../add/project-files.js", () => ({
    ensureProjectFiles
}));
vi.mock("../add/prompts.js", () => ({
    confirmDependencyInstallation,
    confirmInstallation
}));
vi.mock("../add/ui.js", () => ({
    displayManualInstallInstructions
}));
vi.mock("../add/install.js", () => ({
    installNpmDependencies
}));
//# sourceMappingURL=add-entry.mocks.js.map