import { vi } from "vitest";
export const directoryExists = vi.fn();
export const loadConfig = vi.fn();
export const loadLockfile = vi.fn();
export const saveLockfile = vi.fn();
export const loadRegistry = vi.fn();
export const getComponentNames = vi.fn();
export const analyzeDependencies = vi.fn();
export const ensureProjectFiles = vi.fn();
export const installComponents = vi.fn();
export const installNpmDependencies = vi.fn();
export const updateBarrelFile = vi.fn();
export const validateComponents = vi.fn();
export const confirmInstallation = vi.fn();
export const confirmOverwrite = vi.fn();
export const confirmDependencyInstallation = vi.fn();
export const displayInstallationPlan = vi.fn();
export const displayManualInstallInstructions = vi.fn();
export const displayResults = vi.fn();
vi.mock("../../../lib/fs.js", () => ({
    directoryExists
}));
vi.mock("../../../lib/config.js", () => ({
    loadConfig
}));
vi.mock("../../../lib/lockfile.js", () => ({
    loadLockfile,
    saveLockfile
}));
vi.mock("../../../lib/registry.js", () => ({
    loadRegistry
}));
vi.mock("../registry.js", () => ({
    getComponentNames
}));
vi.mock("../analysis.js", () => ({
    analyzeDependencies
}));
vi.mock("../project-files.js", () => ({
    ensureProjectFiles
}));
vi.mock("../install.js", () => ({
    installComponents,
    installNpmDependencies,
    updateBarrelFile
}));
vi.mock("../validation.js", () => ({
    validateComponents
}));
vi.mock("../prompts.js", () => ({
    confirmInstallation,
    confirmOverwrite,
    confirmDependencyInstallation
}));
vi.mock("../ui.js", () => ({
    displayInstallationPlan,
    displayManualInstallInstructions,
    displayResults
}));
//# sourceMappingURL=add.mocks.js.map