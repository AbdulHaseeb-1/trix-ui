import { beforeEach, describe, expect, it, vi } from "vitest";
import "./cli-mocks.js";
import "./add-entry.mocks.js";
import { analyzeEntryDependencies, confirmDependencyInstallation, confirmOverwrite, directoryExists, ensureProjectFiles, getEntryNames, getRegistrySections, installEntries, installNpmDependencies, loadConfig, loadLockfile, loadRegistry, normalizeEntryNames, saveLockfile, validateEntries } from "./add-entry.mocks.js";
let addSectionCommand;
const baseConfig = {
    paths: {
        components: "components/ui",
        sections: "components/sections",
        wrappers: "components/wrappers",
        composites: "components/composites",
        utils: "lib/utils.ts",
        styles: "globals.css"
    }
};
const baseLockfile = {
    components: {},
    sections: {},
    wrappers: {},
    composites: {}
};
describe("add-section command", () => {
    beforeEach(async () => {
        vi.resetModules();
        vi.resetAllMocks();
        vi.spyOn(process, "exit").mockImplementation(() => undefined);
        const mod = await import("../add-section.js");
        addSectionCommand = mod.addSectionCommand;
    });
    it("exits if directory does not exist", async () => {
        directoryExists.mockResolvedValue(false);
        await addSectionCommand.parseAsync(["node", "cli", "hero"]);
        expect(process.exit).toHaveBeenCalledWith(1);
    });
    it("exits when no sections exist in registry", async () => {
        directoryExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue(baseConfig);
        loadRegistry.mockResolvedValue({});
        loadLockfile.mockResolvedValue(baseLockfile);
        getRegistrySections.mockReturnValue([]);
        await addSectionCommand.parseAsync(["node", "cli", "hero"]);
        expect(process.exit).toHaveBeenCalledWith(1);
    });
    it("installs sections and dependencies", async () => {
        directoryExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue(baseConfig);
        loadRegistry.mockResolvedValue({ components: [] });
        loadLockfile.mockResolvedValue(baseLockfile);
        getRegistrySections.mockReturnValue([{ name: "hero" }]);
        normalizeEntryNames.mockReturnValue(["hero"]);
        validateEntries.mockReturnValue({
            valid: ["hero"],
            invalid: [],
            suggestions: []
        });
        analyzeEntryDependencies.mockReturnValue({
            entries: ["hero"],
            componentDependencies: ["button"],
            npmDependencies: new Set(["clsx"]),
            conflicts: [],
            totalTargets: 2,
            totalToInstall: 2,
            missingDependencies: []
        });
        getEntryNames.mockReturnValue(["hero"]);
        ensureProjectFiles.mockResolvedValue(undefined);
        installEntries
            .mockResolvedValueOnce({
            installed: ["button"],
            skipped: [],
            failed: [],
            npmDependencies: new Set(["clsx"])
        })
            .mockResolvedValueOnce({
            installed: ["hero"],
            skipped: [],
            failed: [],
            npmDependencies: new Set()
        });
        saveLockfile.mockResolvedValue(undefined);
        confirmDependencyInstallation.mockResolvedValue(true);
        installNpmDependencies.mockResolvedValue(undefined);
        await addSectionCommand.parseAsync(["node", "cli", "hero", "--yes"]);
        expect(installEntries).toHaveBeenCalled();
        expect(saveLockfile).toHaveBeenCalled();
        expect(installNpmDependencies).toHaveBeenCalled();
    });
    it("exits when sections are invalid", async () => {
        directoryExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue(baseConfig);
        loadRegistry.mockResolvedValue({ components: [] });
        loadLockfile.mockResolvedValue(baseLockfile);
        getRegistrySections.mockReturnValue([{ name: "hero" }]);
        normalizeEntryNames.mockReturnValue(["missing"]);
        validateEntries.mockReturnValue({
            valid: [],
            invalid: ["missing"],
            suggestions: ["hero"]
        });
        await addSectionCommand.parseAsync(["node", "cli", "missing"]);
        expect(process.exit).toHaveBeenCalledWith(1);
        expect(installEntries).not.toHaveBeenCalled();
    });
    it("exits when registry dependencies are missing", async () => {
        directoryExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue(baseConfig);
        loadRegistry.mockResolvedValue({ components: [] });
        loadLockfile.mockResolvedValue(baseLockfile);
        getRegistrySections.mockReturnValue([{ name: "hero" }]);
        normalizeEntryNames.mockReturnValue(["hero"]);
        validateEntries.mockReturnValue({
            valid: ["hero"],
            invalid: [],
            suggestions: []
        });
        analyzeEntryDependencies.mockReturnValue({
            entries: ["hero"],
            componentDependencies: [],
            npmDependencies: new Set(),
            conflicts: [],
            totalTargets: 1,
            totalToInstall: 1,
            missingDependencies: ["button"]
        });
        await addSectionCommand.parseAsync(["node", "cli", "hero"]);
        expect(process.exit).toHaveBeenCalledWith(1);
        expect(installEntries).not.toHaveBeenCalled();
    });
    it("skips npm installation when --skip-deps is used", async () => {
        directoryExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue(baseConfig);
        loadRegistry.mockResolvedValue({ components: [] });
        loadLockfile.mockResolvedValue(baseLockfile);
        getRegistrySections.mockReturnValue([{ name: "hero" }]);
        normalizeEntryNames.mockReturnValue(["hero"]);
        validateEntries.mockReturnValue({
            valid: ["hero"],
            invalid: [],
            suggestions: []
        });
        analyzeEntryDependencies.mockReturnValue({
            entries: ["hero"],
            componentDependencies: [],
            npmDependencies: new Set(["clsx"]),
            conflicts: [],
            totalTargets: 1,
            totalToInstall: 1,
            missingDependencies: []
        });
        ensureProjectFiles.mockResolvedValue(undefined);
        installEntries.mockResolvedValue({
            installed: ["hero"],
            skipped: [],
            failed: [],
            npmDependencies: new Set(["clsx"])
        });
        saveLockfile.mockResolvedValue(undefined);
        await addSectionCommand.parseAsync(["node", "cli", "hero", "--yes", "--skip-deps"]);
        expect(installNpmDependencies).not.toHaveBeenCalled();
    });
    it("cancels when overwrite is declined", async () => {
        directoryExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue(baseConfig);
        loadRegistry.mockResolvedValue({ components: [] });
        loadLockfile.mockResolvedValue({
            ...baseLockfile,
            sections: { hero: { files: [], version: "1", installedAt: "" } }
        });
        getRegistrySections.mockReturnValue([{ name: "hero" }]);
        normalizeEntryNames.mockReturnValue(["hero"]);
        validateEntries.mockReturnValue({
            valid: ["hero"],
            invalid: [],
            suggestions: []
        });
        analyzeEntryDependencies.mockReturnValue({
            entries: ["hero"],
            componentDependencies: [],
            npmDependencies: new Set(),
            conflicts: ["hero"],
            totalTargets: 1,
            totalToInstall: 0,
            missingDependencies: []
        });
        confirmOverwrite.mockResolvedValue(false);
        await addSectionCommand.parseAsync(["node", "cli", "hero"]);
        expect(process.exit).toHaveBeenCalledWith(0);
        expect(installEntries).not.toHaveBeenCalled();
    });
});
//# sourceMappingURL=add-section.test.js.map