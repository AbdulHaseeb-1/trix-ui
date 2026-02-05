import { vi } from "vitest";
// Config and filesystem helpers.
export const getConfigPath = vi.fn();
export const writeConfig = vi.fn();
export const fileExists = vi.fn();
// Lockfile helpers.
export const lockfileExists = vi.fn();
export const saveLockfile = vi.fn();
export const createEmptyLockfile = vi.fn();
// Init composition and dependency helpers.
export const createConfig = vi.fn();
export const checkDependencies = vi.fn();
export const confirmInstallation = vi.fn();
export const installDependencies = vi.fn();
// Project detection and validation.
export const directoryExists = vi.fn();
export const detectProject = vi.fn();
export const validateProject = vi.fn();
// Tailwind/TS setup.
export const setupGlobalStyles = vi.fn();
export const setupTailwind = vi.fn();
export const setupTypeScriptPaths = vi.fn();
export const setupJavaScriptPaths = vi.fn();
export const ensureGlobalStyleImport = vi.fn();
export const validateViteAliasSupport = vi.fn();
export const ensureInitProjectFiles = vi.fn();
// UI messaging.
export const displayProjectInfo = vi.fn();
export const displaySuccessMessage = vi.fn();
// Prompt handling.
export const promptsMock = vi.fn();
// Wire mocks to modules used by init command.
vi.mock("../../../lib/config.js", () => ({
    getConfigPath,
    writeConfig
}));
vi.mock("../../../lib/fs.js", () => ({
    fileExists
}));
vi.mock("../../../lib/lockfile.js", () => ({
    lockfileExists,
    saveLockfile,
    createEmptyLockfile
}));
vi.mock("../config.js", () => ({
    createConfig
}));
vi.mock("../dependencies.js", () => ({
    checkDependencies,
    confirmInstallation,
    installDependencies
}));
vi.mock("../filesystem.js", () => ({
    directoryExists
}));
vi.mock("../project.js", () => ({
    detectProject,
    validateProject
}));
vi.mock("../tailwind.js", () => ({
    setupGlobalStyles,
    setupTailwind
}));
vi.mock("../tsconfig.js", () => ({
    setupTypeScriptPaths,
    setupJavaScriptPaths
}));
vi.mock("../style-imports.js", () => ({
    ensureGlobalStyleImport
}));
vi.mock("../vite.js", () => ({
    validateViteAliasSupport
}));
vi.mock("../project-files.js", () => ({
    ensureInitProjectFiles
}));
vi.mock("../ui.js", () => ({
    displayProjectInfo,
    displaySuccessMessage
}));
vi.mock("prompts", () => ({
    default: promptsMock
}));
//# sourceMappingURL=init.mocks.js.map