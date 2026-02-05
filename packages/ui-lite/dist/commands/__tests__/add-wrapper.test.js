import { beforeEach, describe, expect, it, vi } from "vitest";
import "./cli-mocks.js";
import "./add-entry.mocks.js";
import { analyzeEntryDependencies, confirmDependencyInstallation, confirmOverwrite, directoryExists, ensureProjectFiles, getRegistryWrappers, installEntries, installNpmDependencies, loadConfig, loadLockfile, loadRegistry, normalizeEntryNames, saveLockfile, validateEntries } from "./add-entry.mocks.js";
let addWrapperCommand;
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
describe("add-wrapper command", () => {
    beforeEach(async () => {
        vi.resetModules();
        vi.resetAllMocks();
        vi.spyOn(process, "exit").mockImplementation(() => undefined);
        const mod = await import("../add-wrapper.js");
        addWrapperCommand = mod.addWrapperCommand;
    });
    it("exits if directory does not exist", async () => {
        directoryExists.mockResolvedValue(false);
        await addWrapperCommand.parseAsync(["node", "cli", "glow-wrapper"]);
        expect(process.exit).toHaveBeenCalledWith(1);
    });
    it("exits when no wrappers exist in registry", async () => {
        directoryExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue(baseConfig);
        loadRegistry.mockResolvedValue({});
        loadLockfile.mockResolvedValue(baseLockfile);
        getRegistryWrappers.mockReturnValue([]);
        await addWrapperCommand.parseAsync(["node", "cli", "glow-wrapper"]);
        expect(process.exit).toHaveBeenCalledWith(1);
    });
    it("installs wrappers and dependencies", async () => {
        directoryExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue(baseConfig);
        loadRegistry.mockResolvedValue({ components: [] });
        loadLockfile.mockResolvedValue(baseLockfile);
        getRegistryWrappers.mockReturnValue([{ name: "glow-wrapper" }]);
        normalizeEntryNames.mockReturnValue(["glow-wrapper"]);
        validateEntries.mockReturnValue({
            valid: ["glow-wrapper"],
            invalid: [],
            suggestions: []
        });
        analyzeEntryDependencies.mockReturnValue({
            entries: ["glow-wrapper"],
            componentDependencies: ["button"],
            npmDependencies: new Set(["clsx"]),
            conflicts: [],
            totalTargets: 2,
            totalToInstall: 2,
            missingDependencies: []
        });
        ensureProjectFiles.mockResolvedValue(undefined);
        installEntries
            .mockResolvedValueOnce({
            installed: ["button"],
            skipped: [],
            failed: [],
            npmDependencies: new Set(["clsx"])
        })
            .mockResolvedValueOnce({
            installed: ["glow-wrapper"],
            skipped: [],
            failed: [],
            npmDependencies: new Set()
        });
        saveLockfile.mockResolvedValue(undefined);
        confirmDependencyInstallation.mockResolvedValue(true);
        installNpmDependencies.mockResolvedValue(undefined);
        await addWrapperCommand.parseAsync(["node", "cli", "glow-wrapper", "--yes"]);
        expect(installEntries).toHaveBeenCalled();
        expect(saveLockfile).toHaveBeenCalled();
        expect(installNpmDependencies).toHaveBeenCalled();
    });
    it("exits when wrappers are invalid", async () => {
        directoryExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue(baseConfig);
        loadRegistry.mockResolvedValue({ components: [] });
        loadLockfile.mockResolvedValue(baseLockfile);
        getRegistryWrappers.mockReturnValue([{ name: "glow-wrapper" }]);
        normalizeEntryNames.mockReturnValue(["missing"]);
        validateEntries.mockReturnValue({
            valid: [],
            invalid: ["missing"],
            suggestions: ["glow-wrapper"]
        });
        await addWrapperCommand.parseAsync(["node", "cli", "missing"]);
        expect(process.exit).toHaveBeenCalledWith(1);
        expect(installEntries).not.toHaveBeenCalled();
    });
    it("skips npm installation when --skip-deps is used", async () => {
        directoryExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue(baseConfig);
        loadRegistry.mockResolvedValue({ components: [] });
        loadLockfile.mockResolvedValue(baseLockfile);
        getRegistryWrappers.mockReturnValue([{ name: "glow-wrapper" }]);
        normalizeEntryNames.mockReturnValue(["glow-wrapper"]);
        validateEntries.mockReturnValue({
            valid: ["glow-wrapper"],
            invalid: [],
            suggestions: []
        });
        analyzeEntryDependencies.mockReturnValue({
            entries: ["glow-wrapper"],
            componentDependencies: [],
            npmDependencies: new Set(["clsx"]),
            conflicts: [],
            totalTargets: 1,
            totalToInstall: 1,
            missingDependencies: []
        });
        ensureProjectFiles.mockResolvedValue(undefined);
        installEntries.mockResolvedValue({
            installed: ["glow-wrapper"],
            skipped: [],
            failed: [],
            npmDependencies: new Set(["clsx"])
        });
        saveLockfile.mockResolvedValue(undefined);
        await addWrapperCommand.parseAsync([
            "node",
            "cli",
            "glow-wrapper",
            "--yes",
            "--skip-deps"
        ]);
        expect(installNpmDependencies).not.toHaveBeenCalled();
    });
    it("cancels when overwrite is declined", async () => {
        directoryExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue(baseConfig);
        loadRegistry.mockResolvedValue({ components: [] });
        loadLockfile.mockResolvedValue({
            ...baseLockfile,
            wrappers: { "glow-wrapper": { files: [], version: "1", installedAt: "" } }
        });
        getRegistryWrappers.mockReturnValue([{ name: "glow-wrapper" }]);
        normalizeEntryNames.mockReturnValue(["glow-wrapper"]);
        validateEntries.mockReturnValue({
            valid: ["glow-wrapper"],
            invalid: [],
            suggestions: []
        });
        analyzeEntryDependencies.mockReturnValue({
            entries: ["glow-wrapper"],
            componentDependencies: [],
            npmDependencies: new Set(),
            conflicts: ["glow-wrapper"],
            totalTargets: 1,
            totalToInstall: 0,
            missingDependencies: []
        });
        confirmOverwrite.mockResolvedValue(false);
        await addWrapperCommand.parseAsync(["node", "cli", "glow-wrapper"]);
        expect(process.exit).toHaveBeenCalledWith(0);
        expect(installEntries).not.toHaveBeenCalled();
    });
});
//# sourceMappingURL=add-wrapper.test.js.map