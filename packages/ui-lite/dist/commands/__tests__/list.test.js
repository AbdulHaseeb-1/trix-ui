import { beforeEach, describe, expect, it, vi } from "vitest";
import "./cli-mocks.js";
import "./list.mocks.js";
import { configExists, getRegistryComposites, getRegistrySections, getRegistryWrappers, loadBundledRegistry, loadConfig, loadRegistry } from "./list.mocks.js";
let listCommand;
describe("list command", () => {
    beforeEach(async () => {
        vi.resetModules();
        vi.resetAllMocks();
        vi.spyOn(process, "exit").mockImplementation(() => undefined);
        const mod = await import("../list.js");
        listCommand = mod.listCommand;
    });
    it("lists registry entries by type", async () => {
        const logSpy = vi.spyOn(console, "log").mockImplementation(() => undefined);
        configExists.mockResolvedValue(false);
        loadBundledRegistry.mockResolvedValue({
            components: [{ name: "button", description: "Button", files: [] }]
        });
        getRegistrySections.mockReturnValue([{ name: "hero", description: "Hero", files: [] }]);
        getRegistryWrappers.mockReturnValue([]);
        getRegistryComposites.mockReturnValue([]);
        await listCommand.parseAsync(["node", "cli", "--type", "components"]);
        expect(loadBundledRegistry).toHaveBeenCalled();
        expect(loadRegistry).not.toHaveBeenCalled();
        expect(process.exit).not.toHaveBeenCalledWith(1);
        logSpy.mockRestore();
    });
    it("uses project registry when config exists", async () => {
        const logSpy = vi.spyOn(console, "log").mockImplementation(() => undefined);
        configExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue({ registry: { type: "bundled" } });
        loadRegistry.mockResolvedValue({
            components: [{ name: "card", description: "Card", files: [] }]
        });
        getRegistrySections.mockReturnValue([]);
        getRegistryWrappers.mockReturnValue([]);
        getRegistryComposites.mockReturnValue([]);
        await listCommand.parseAsync(["node", "cli"]);
        expect(loadRegistry).toHaveBeenCalled();
        expect(loadBundledRegistry).not.toHaveBeenCalled();
        logSpy.mockRestore();
    });
    it("exits on invalid type", async () => {
        configExists.mockResolvedValue(false);
        loadBundledRegistry.mockResolvedValue({ components: [] });
        getRegistrySections.mockReturnValue([]);
        getRegistryWrappers.mockReturnValue([]);
        getRegistryComposites.mockReturnValue([]);
        await listCommand.parseAsync(["node", "cli", "--type", "invalid"]);
        expect(process.exit).toHaveBeenCalledWith(1);
    });
    it("exits when registry load fails", async () => {
        configExists.mockResolvedValue(false);
        loadBundledRegistry.mockRejectedValue(new Error("Registry load failed"));
        await listCommand.parseAsync(["node", "cli"]);
        expect(process.exit).toHaveBeenCalledWith(1);
    });
});
//# sourceMappingURL=list.test.js.map