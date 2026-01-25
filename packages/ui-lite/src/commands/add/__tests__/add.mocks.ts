import { vi } from "vitest";
import type { Mock } from "vitest";

export const directoryExists: Mock = vi.fn();
export const loadConfig: Mock = vi.fn();
export const loadLockfile: Mock = vi.fn();
export const saveLockfile: Mock = vi.fn();
export const loadRegistry: Mock = vi.fn();
export const getComponentNames: Mock = vi.fn();
export const analyzeDependencies: Mock = vi.fn();
export const ensureProjectFiles: Mock = vi.fn();
export const installComponents: Mock = vi.fn();
export const installNpmDependencies: Mock = vi.fn();
export const updateBarrelFile: Mock = vi.fn();
export const validateComponents: Mock = vi.fn();
export const confirmInstallation: Mock = vi.fn();
export const confirmOverwrite: Mock = vi.fn();
export const confirmDependencyInstallation: Mock = vi.fn();
export const displayInstallationPlan: Mock = vi.fn();
export const displayManualInstallInstructions: Mock = vi.fn();
export const displayResults: Mock = vi.fn();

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
