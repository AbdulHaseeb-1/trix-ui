import { beforeEach, describe, expect, it, vi } from "vitest";
import "./cli-mocks.js";
import "./remove.mocks.js";
import { getRegistrySections, loadConfig, loadLockfile, loadRegistry, removeEntries, saveLockfile } from "./remove.mocks.js";
let removeCommand;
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
const baseRegistry = {
    components: [{ name: "button", description: "Button", files: [] }],
    sections: [{ name: "hero", description: "Hero", files: [] }]
};
const baseLockfile = {
    version: 1,
    components: {},
    sections: {},
    wrappers: {},
    composites: {}
};
describe("remove command", () => {
    beforeEach(async () => {
        vi.resetModules();
        vi.resetAllMocks();
        vi.spyOn(process, "exit").mockImplementation(() => undefined);
        const mod = await import("../remove.js");
        removeCommand = mod.removeCommand;
    });
    it("exits when no targets are provided", async () => {
        await removeCommand.parseAsync(["node", "cli"]);
        expect(process.exit).toHaveBeenCalledWith(1);
    });
    it("exits when multiple target types are provided", async () => {
        await removeCommand.parseAsync([
            "node",
            "cli",
            "button",
            "--section",
            "hero"
        ]);
        expect(process.exit).toHaveBeenCalledWith(1);
    });
    it("removes component entries and saves lockfile", async () => {
        loadConfig.mockResolvedValue(baseConfig);
        loadRegistry.mockResolvedValue(baseRegistry);
        loadLockfile.mockResolvedValue(baseLockfile);
        removeEntries.mockResolvedValue({
            removed: ["button"],
            skipped: []
        });
        await removeCommand.parseAsync(["node", "cli", "button", "--cwd", "C:\\project"]);
        expect(removeEntries).toHaveBeenCalledWith(expect.objectContaining({
            cwd: "C:\\project",
            config: baseConfig,
            registryEntries: baseRegistry.components,
            lockEntries: baseLockfile.components,
            names: ["button"],
            force: false
        }));
        expect(saveLockfile).toHaveBeenCalledWith("C:\\project", baseLockfile);
    });
    it("removes section entries when --section is used", async () => {
        loadConfig.mockResolvedValue(baseConfig);
        loadRegistry.mockResolvedValue(baseRegistry);
        loadLockfile.mockResolvedValue(baseLockfile);
        getRegistrySections.mockReturnValue(baseRegistry.sections);
        removeEntries.mockResolvedValue({
            removed: ["hero"],
            skipped: []
        });
        await removeCommand.parseAsync([
            "node",
            "cli",
            "--section",
            "hero",
            "--cwd",
            "C:\\project"
        ]);
        expect(removeEntries).toHaveBeenCalledWith(expect.objectContaining({
            cwd: "C:\\project",
            config: baseConfig,
            registryEntries: baseRegistry.sections,
            lockEntries: baseLockfile.sections,
            names: ["hero"],
            force: false
        }));
        expect(saveLockfile).toHaveBeenCalledWith("C:\\project", baseLockfile);
    });
    it("passes force flag to removeEntries", async () => {
        loadConfig.mockResolvedValue(baseConfig);
        loadRegistry.mockResolvedValue(baseRegistry);
        loadLockfile.mockResolvedValue(baseLockfile);
        removeEntries.mockResolvedValue({
            removed: [],
            skipped: ["button"]
        });
        await removeCommand.parseAsync([
            "node",
            "cli",
            "button",
            "--cwd",
            "C:\\project",
            "--force"
        ]);
        expect(removeEntries).toHaveBeenCalledWith(expect.objectContaining({
            force: true
        }));
    });
});
//# sourceMappingURL=remove.test.js.map