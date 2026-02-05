import { beforeEach, describe, expect, it, vi } from "vitest";
import "./cli-mocks.js";
import "./add-entry.mocks.js";
import { analyzeEntryDependencies, confirmDependencyInstallation, confirmOverwrite, directoryExists, ensureProjectFiles, getRegistryComposites, installEntries, installNpmDependencies, loadConfig, loadLockfile, loadRegistry, normalizeEntryNames, saveLockfile, validateEntries } from "./add-entry.mocks.js";
let addCompositeCommand;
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
describe("add-composite command", () => {
    beforeEach(async () => {
        vi.resetModules();
        vi.resetAllMocks();
        vi.spyOn(process, "exit").mockImplementation(() => undefined);
        const mod = await import("../add-composite.js");
        addCompositeCommand = mod.addCompositeCommand;
    });
    it("exits if directory does not exist", async () => {
        directoryExists.mockResolvedValue(false);
        await addCompositeCommand.parseAsync(["node", "cli", "marketing-stack"]);
        expect(process.exit).toHaveBeenCalledWith(1);
    });
    it("exits when no composites exist in registry", async () => {
        directoryExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue(baseConfig);
        loadRegistry.mockResolvedValue({});
        loadLockfile.mockResolvedValue(baseLockfile);
        getRegistryComposites.mockReturnValue([]);
        await addCompositeCommand.parseAsync(["node", "cli", "marketing-stack"]);
        expect(process.exit).toHaveBeenCalledWith(1);
    });
    it("installs composites and dependencies", async () => {
        directoryExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue(baseConfig);
        loadRegistry.mockResolvedValue({ components: [] });
        loadLockfile.mockResolvedValue(baseLockfile);
        getRegistryComposites.mockReturnValue([{ name: "marketing-stack" }]);
        normalizeEntryNames.mockReturnValue(["marketing-stack"]);
        validateEntries.mockReturnValue({
            valid: ["marketing-stack"],
            invalid: [],
            suggestions: []
        });
        analyzeEntryDependencies.mockReturnValue({
            entries: ["marketing-stack"],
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
            installed: ["marketing-stack"],
            skipped: [],
            failed: [],
            npmDependencies: new Set()
        });
        saveLockfile.mockResolvedValue(undefined);
        confirmDependencyInstallation.mockResolvedValue(true);
        installNpmDependencies.mockResolvedValue(undefined);
        await addCompositeCommand.parseAsync(["node", "cli", "marketing-stack", "--yes"]);
        expect(installEntries).toHaveBeenCalled();
        expect(saveLockfile).toHaveBeenCalled();
        expect(installNpmDependencies).toHaveBeenCalled();
    });
    it("exits when composites are invalid", async () => {
        directoryExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue(baseConfig);
        loadRegistry.mockResolvedValue({ components: [] });
        loadLockfile.mockResolvedValue(baseLockfile);
        getRegistryComposites.mockReturnValue([{ name: "marketing-stack" }]);
        normalizeEntryNames.mockReturnValue(["missing"]);
        validateEntries.mockReturnValue({
            valid: [],
            invalid: ["missing"],
            suggestions: ["marketing-stack"]
        });
        await addCompositeCommand.parseAsync(["node", "cli", "missing"]);
        expect(process.exit).toHaveBeenCalledWith(1);
        expect(installEntries).not.toHaveBeenCalled();
    });
    it("skips npm installation when --skip-deps is used", async () => {
        directoryExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue(baseConfig);
        loadRegistry.mockResolvedValue({ components: [] });
        loadLockfile.mockResolvedValue(baseLockfile);
        getRegistryComposites.mockReturnValue([{ name: "marketing-stack" }]);
        normalizeEntryNames.mockReturnValue(["marketing-stack"]);
        validateEntries.mockReturnValue({
            valid: ["marketing-stack"],
            invalid: [],
            suggestions: []
        });
        analyzeEntryDependencies.mockReturnValue({
            entries: ["marketing-stack"],
            componentDependencies: [],
            npmDependencies: new Set(["clsx"]),
            conflicts: [],
            totalTargets: 1,
            totalToInstall: 1,
            missingDependencies: []
        });
        ensureProjectFiles.mockResolvedValue(undefined);
        installEntries.mockResolvedValue({
            installed: ["marketing-stack"],
            skipped: [],
            failed: [],
            npmDependencies: new Set(["clsx"])
        });
        saveLockfile.mockResolvedValue(undefined);
        await addCompositeCommand.parseAsync([
            "node",
            "cli",
            "marketing-stack",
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
            composites: { "marketing-stack": { files: [], version: "1", installedAt: "" } }
        });
        getRegistryComposites.mockReturnValue([{ name: "marketing-stack" }]);
        normalizeEntryNames.mockReturnValue(["marketing-stack"]);
        validateEntries.mockReturnValue({
            valid: ["marketing-stack"],
            invalid: [],
            suggestions: []
        });
        analyzeEntryDependencies.mockReturnValue({
            entries: ["marketing-stack"],
            componentDependencies: [],
            npmDependencies: new Set(),
            conflicts: ["marketing-stack"],
            totalTargets: 1,
            totalToInstall: 0,
            missingDependencies: []
        });
        confirmOverwrite.mockResolvedValue(false);
        await addCompositeCommand.parseAsync(["node", "cli", "marketing-stack"]);
        expect(process.exit).toHaveBeenCalledWith(0);
        expect(installEntries).not.toHaveBeenCalled();
    });
});
//# sourceMappingURL=add-composite.test.js.map