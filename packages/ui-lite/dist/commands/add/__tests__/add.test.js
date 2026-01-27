import { describe, it, expect, vi, beforeEach } from "vitest";
import { addCommand } from "../../add.js";
import "./__mocks__/cli-mocks.js";
import "./add.mocks.js";
import { analyzeDependencies, directoryExists, getComponentNames, installComponents, loadConfig, loadLockfile, loadRegistry, validateComponents } from "./add.mocks.js";
describe("add command", () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });
    it("exits if directory does not exist", async () => {
        directoryExists.mockResolvedValue(false);
        await addCommand.parseAsync(["node", "cli", "add", "button"]);
        expect(process.exit).toHaveBeenCalledWith(1);
    });
    it("exits if component does not exist", async () => {
        directoryExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue({});
        loadRegistry.mockResolvedValue({});
        loadLockfile.mockResolvedValue({});
        validateComponents.mockReturnValue({
            valid: [],
            invalid: ["button"],
            suggestions: []
        });
        await addCommand.parseAsync(["node", "cli", "add", "button"]);
        expect(process.exit).toHaveBeenCalledWith(1);
    });
    it("installs a valid component successfully", async () => {
        directoryExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue({ barrel: false });
        loadRegistry.mockResolvedValue({});
        loadLockfile.mockResolvedValue({});
        validateComponents.mockReturnValue({
            valid: ["button"],
            invalid: [],
            suggestions: []
        });
        analyzeDependencies.mockReturnValue({
            components: ["button"],
            dependencies: new Set(),
            npmDependencies: new Set(),
            conflicts: [],
            totalToInstall: 1,
            missingDependencies: []
        });
        installComponents.mockResolvedValue({
            installed: ["button"],
            failed: [],
            npmDependencies: new Set()
        });
        await addCommand.parseAsync(["node", "cli", "add", "button", "--yes"]);
        expect(installComponents).toHaveBeenCalled();
    });
    it("installs all components when 'all' is used", async () => {
        directoryExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue({});
        loadRegistry.mockResolvedValue({});
        loadLockfile.mockResolvedValue({});
        getComponentNames.mockReturnValue(["button", "card"]);
        validateComponents.mockReturnValue({
            valid: ["button", "card"],
            invalid: [],
            suggestions: []
        });
        analyzeDependencies.mockReturnValue({
            components: ["button", "card"],
            dependencies: new Set(),
            npmDependencies: new Set(),
            conflicts: [],
            totalToInstall: 2,
            missingDependencies: []
        });
        installComponents.mockResolvedValue({
            installed: ["button", "card"],
            failed: [],
            npmDependencies: new Set()
        });
        await addCommand.parseAsync(["node", "cli", "add", "all", "--yes"]);
        expect(installComponents).toHaveBeenCalled();
    });
    it("forces overwrite when --force is passed", async () => {
        directoryExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue({});
        loadRegistry.mockResolvedValue({});
        loadLockfile.mockResolvedValue({});
        validateComponents.mockReturnValue({
            valid: ["button"],
            invalid: [],
            suggestions: []
        });
        analyzeDependencies.mockReturnValue({
            components: ["button"],
            dependencies: new Set(),
            npmDependencies: new Set(),
            conflicts: ["button"],
            totalToInstall: 0,
            missingDependencies: []
        });
        installComponents.mockResolvedValue({
            installed: ["button"],
            failed: [],
            npmDependencies: new Set()
        });
        await addCommand.parseAsync([
            "node",
            "cli",
            "add",
            "button",
            "--force",
            "--yes"
        ]);
        expect(installComponents).toHaveBeenCalled();
    });
    it("exits with failure if install fails", async () => {
        directoryExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue({});
        loadRegistry.mockResolvedValue({});
        loadLockfile.mockResolvedValue({});
        validateComponents.mockReturnValue({
            valid: ["button"],
            invalid: [],
            suggestions: []
        });
        analyzeDependencies.mockReturnValue({
            components: ["hbutton"],
            dependencies: new Set(),
            npmDependencies: new Set(),
            conflicts: [],
            totalToInstall: 1,
            missingDependencies: []
        });
        installComponents.mockResolvedValue({
            installed: [],
            failed: ["button"],
            npmDependencies: new Set()
        });
        await addCommand.parseAsync(["node", "cli", "add", "button", "--yes"]);
        expect(process.exit).toHaveBeenCalledWith(1);
    });
});
//# sourceMappingURL=add.test.js.map