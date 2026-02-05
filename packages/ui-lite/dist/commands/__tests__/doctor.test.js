import { beforeEach, describe, expect, it, vi } from "vitest";
import "./cli-mocks.js";
import "./doctor.mocks.js";
import { fileExists, getConfigPath, loadConfig, loadRegistry, lockfileExists } from "./doctor.mocks.js";
let doctorCommand;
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
describe("doctor command", () => {
    beforeEach(async () => {
        vi.resetModules();
        vi.resetAllMocks();
        vi.spyOn(process, "exit").mockImplementation(() => undefined);
        const mod = await import("../doctor.js");
        doctorCommand = mod.doctorCommand;
    });
    it("reports issues when config is missing", async () => {
        const logSpy = vi.spyOn(console, "log").mockImplementation(() => undefined);
        getConfigPath.mockReturnValue("C:\\project\\trix-ui.json");
        fileExists.mockImplementation(async (path) => path !== "C:\\project\\trix-ui.json");
        loadConfig.mockRejectedValue(new Error("Config file not found"));
        lockfileExists.mockResolvedValue(false);
        await doctorCommand.parseAsync(["node", "cli", "--cwd", "C:\\project"]);
        expect(process.exit).toHaveBeenCalledWith(1);
        logSpy.mockRestore();
    });
    it("passes when all checks succeed", async () => {
        const logSpy = vi.spyOn(console, "log").mockImplementation(() => undefined);
        getConfigPath.mockReturnValue("C:\\project\\trix-ui.json");
        fileExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue(baseConfig);
        loadRegistry.mockResolvedValue({});
        lockfileExists.mockResolvedValue(true);
        await doctorCommand.parseAsync(["node", "cli", "--cwd", "C:\\project"]);
        expect(process.exit).not.toHaveBeenCalledWith(1);
        expect(logSpy).toHaveBeenCalledWith("All checks passed.");
        logSpy.mockRestore();
    });
    it("reports registry load failures", async () => {
        const logSpy = vi.spyOn(console, "log").mockImplementation(() => undefined);
        getConfigPath.mockReturnValue("C:\\project\\trix-ui.json");
        fileExists.mockResolvedValue(true);
        loadConfig.mockResolvedValue(baseConfig);
        loadRegistry.mockRejectedValue(new Error("Registry load failed"));
        lockfileExists.mockResolvedValue(true);
        await doctorCommand.parseAsync(["node", "cli", "--cwd", "C:\\project"]);
        expect(process.exit).toHaveBeenCalledWith(1);
        logSpy.mockRestore();
    });
    it("reports missing project files", async () => {
        const logSpy = vi.spyOn(console, "log").mockImplementation(() => undefined);
        getConfigPath.mockReturnValue("C:\\project\\trix-ui.json");
        loadConfig.mockResolvedValue(baseConfig);
        loadRegistry.mockResolvedValue({});
        lockfileExists.mockResolvedValue(true);
        fileExists.mockImplementation(async (path) => {
            if (path === "C:\\project\\trix-ui.json") {
                return true;
            }
            if (path.includes("components")) {
                return false;
            }
            if (path.includes("globals.css")) {
                return false;
            }
            return true;
        });
        await doctorCommand.parseAsync(["node", "cli", "--cwd", "C:\\project"]);
        expect(process.exit).toHaveBeenCalledWith(1);
        logSpy.mockRestore();
    });
});
//# sourceMappingURL=doctor.test.js.map