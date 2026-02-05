import { beforeEach, describe, expect, it, vi } from "vitest";
// Load shared CLI mocks first so process.exit and logger are stubbed.
import "../../__tests__/cli-mocks.js";
// Register module mocks before importing the command under test.
import "./init.mocks.js";
import { checkDependencies, createEmptyLockfile, confirmInstallation, createConfig, detectProject, directoryExists, displayProjectInfo, displaySuccessMessage, ensureInitProjectFiles, ensureGlobalStyleImport, fileExists, getConfigPath, installDependencies, lockfileExists, promptsMock, saveLockfile, setupGlobalStyles, setupJavaScriptPaths, setupTailwind, setupTypeScriptPaths, validateViteAliasSupport, validateProject, writeConfig } from "./init.mocks.js";
// Init command reference populated per test to ensure clean module state.
let initCommand;
// Base project info used in multiple test cases.
const baseProjectInfo = {
    framework: "react",
    typescript: true,
    tailwind: true,
    packageManager: "npm",
    srcDir: false,
    appDir: false,
    pagesDir: false,
    hasComponents: false
};
// Base config used for expectation comparisons.
const baseConfig = {
    typescript: true,
    tailwind: true,
    framework: "react",
    barrel: false,
    registry: { type: "bundled" },
    paths: {
        components: "components/ui",
        sections: "components/sections",
        wrappers: "components/wrappers",
        composites: "components/composites",
        utils: "lib/utils.ts",
        styles: "globals.css"
    }
};
describe("init command", () => {
    beforeEach(async () => {
        // Reset module cache so mocked imports are applied to a fresh command instance.
        vi.resetModules();
        // Reset all mocks to keep test cases isolated.
        vi.resetAllMocks();
        // Re-stub process.exit because restoreMocks resets spies between tests.
        vi.spyOn(process, "exit").mockImplementation(() => undefined);
        lockfileExists.mockResolvedValue(false);
        createEmptyLockfile.mockReturnValue({
            version: 1,
            components: {},
            sections: {},
            wrappers: {},
            composites: {},
            updatedAt: ""
        });
        // Import the command after mocks are registered.
        const mod = await import("../../init.js");
        initCommand = mod.initCommand;
    });
    it("exits if directory does not exist", async () => {
        // Arrange: simulate missing working directory.
        directoryExists.mockResolvedValue(false);
        // Act: run init command.
        await initCommand.parseAsync(["node", "cli"]);
        // Assert: process exits with failure.
        expect(process.exit).toHaveBeenCalledWith(1);
    });
    it("exits when project validation fails", async () => {
        // Arrange: project detected but validation fails.
        directoryExists.mockResolvedValue(true);
        detectProject.mockResolvedValue(baseProjectInfo);
        validateProject.mockResolvedValue({
            valid: false,
            errors: ["missing package.json"],
            warnings: []
        });
        // Act: run init command.
        await initCommand.parseAsync(["node", "cli"]);
        // Assert: exit with failure and no config written.
        expect(process.exit).toHaveBeenCalledWith(1);
        expect(writeConfig).not.toHaveBeenCalled();
    });
    it("cancels when config exists and user declines overwrite", async () => {
        // Arrange: config exists and user rejects overwrite.
        directoryExists.mockResolvedValue(true);
        detectProject.mockResolvedValue(baseProjectInfo);
        validateProject.mockResolvedValue({
            valid: true,
            errors: [],
            warnings: []
        });
        getConfigPath.mockReturnValue("C:\\project\\trix-ui.json");
        fileExists.mockResolvedValue(true);
        promptsMock.mockResolvedValue({ overwrite: false });
        // Act: run init command.
        await initCommand.parseAsync(["node", "cli"]);
        // Assert: exit success (cancel) and no writes.
        expect(process.exit).toHaveBeenCalledWith(0);
        expect(writeConfig).not.toHaveBeenCalled();
        expect(saveLockfile).not.toHaveBeenCalled();
    });
    it("overwrites config when --yes is provided", async () => {
        directoryExists.mockResolvedValue(true);
        detectProject.mockResolvedValue(baseProjectInfo);
        validateProject.mockResolvedValue({
            valid: true,
            errors: [],
            warnings: []
        });
        getConfigPath.mockReturnValue("C:\\project\\trix-ui.json");
        fileExists.mockResolvedValue(true);
        checkDependencies.mockResolvedValue({
            required: [],
            devDependencies: [],
            missing: []
        });
        createConfig.mockReturnValue(baseConfig);
        await initCommand.parseAsync([
            "node",
            "cli",
            "--cwd",
            "C:\\project",
            "--yes"
        ]);
        expect(promptsMock).not.toHaveBeenCalled();
        expect(writeConfig).toHaveBeenCalledWith("C:\\project", baseConfig, true);
    });
    it("fails silently when config exists and --silent is used without --force or --yes", async () => {
        directoryExists.mockResolvedValue(true);
        detectProject.mockResolvedValue(baseProjectInfo);
        validateProject.mockResolvedValue({
            valid: true,
            errors: [],
            warnings: []
        });
        getConfigPath.mockReturnValue("C:\\project\\trix-ui.json");
        fileExists.mockResolvedValue(true);
        await initCommand.parseAsync([
            "node",
            "cli",
            "--cwd",
            "C:\\project",
            "--silent"
        ]);
        expect(promptsMock).not.toHaveBeenCalled();
        expect(writeConfig).not.toHaveBeenCalled();
        expect(process.exit).toHaveBeenCalledWith(1);
    });
    it("runs init flow with dependencies and typescript setup", async () => {
        // Arrange: tailwind missing to trigger dependency install flow.
        const projectInfo = {
            ...baseProjectInfo,
            tailwind: false
        };
        directoryExists.mockResolvedValue(true);
        detectProject.mockResolvedValue(projectInfo);
        validateProject.mockResolvedValue({
            valid: true,
            errors: [],
            warnings: []
        });
        getConfigPath.mockReturnValue("C:\\project\\trix-ui.json");
        fileExists.mockResolvedValue(false);
        checkDependencies.mockResolvedValue({
            required: [],
            devDependencies: ["tailwindcss"],
            missing: ["tailwindcss"]
        });
        confirmInstallation.mockResolvedValue(true);
        createConfig.mockReturnValue(baseConfig);
        // Act: run init command with explicit cwd.
        await initCommand.parseAsync(["node", "cli", "--cwd", "C:\\project"]);
        // Assert: setup steps and writes executed.
        expect(setupTailwind).toHaveBeenCalled();
        expect(createConfig).toHaveBeenCalledWith(projectInfo, expect.objectContaining({ cwd: "C:\\project" }));
        expect(writeConfig).toHaveBeenCalledWith("C:\\project", baseConfig, false);
        expect(ensureInitProjectFiles).toHaveBeenCalledWith("C:\\project", baseConfig, projectInfo, expect.objectContaining({ cwd: "C:\\project" }));
        expect(setupGlobalStyles).toHaveBeenCalledWith("C:\\project", baseConfig, expect.objectContaining({ cwd: "C:\\project" }));
        expect(ensureGlobalStyleImport).toHaveBeenCalled();
        expect(installDependencies).toHaveBeenCalled();
        expect(setupTypeScriptPaths).toHaveBeenCalledWith("C:\\project", projectInfo);
        // Assert: user-facing output displayed.
        expect(displayProjectInfo).toHaveBeenCalled();
        expect(displaySuccessMessage).toHaveBeenCalled();
        expect(saveLockfile).toHaveBeenCalled();
    });
    it("forces config overwrite when --force is passed", async () => {
        directoryExists.mockResolvedValue(true);
        detectProject.mockResolvedValue(baseProjectInfo);
        validateProject.mockResolvedValue({
            valid: true,
            errors: [],
            warnings: []
        });
        getConfigPath.mockReturnValue("C:\\project\\trix-ui.json");
        fileExists.mockResolvedValue(true);
        checkDependencies.mockResolvedValue({
            required: [],
            devDependencies: [],
            missing: []
        });
        createConfig.mockReturnValue(baseConfig);
        await initCommand.parseAsync([
            "node",
            "cli",
            "--cwd",
            "C:\\project",
            "--force"
        ]);
        expect(promptsMock).not.toHaveBeenCalled();
        expect(writeConfig).toHaveBeenCalledWith("C:\\project", baseConfig, true);
    });
    it("continues when dependency installation is declined", async () => {
        const projectInfo = {
            ...baseProjectInfo,
            tailwind: false
        };
        directoryExists.mockResolvedValue(true);
        detectProject.mockResolvedValue(projectInfo);
        validateProject.mockResolvedValue({
            valid: true,
            errors: [],
            warnings: []
        });
        getConfigPath.mockReturnValue("C:\\project\\trix-ui.json");
        fileExists.mockResolvedValue(false);
        checkDependencies.mockResolvedValue({
            required: [],
            devDependencies: ["tailwindcss"],
            missing: ["tailwindcss"]
        });
        confirmInstallation.mockResolvedValue(false);
        createConfig.mockReturnValue(baseConfig);
        await initCommand.parseAsync(["node", "cli", "--cwd", "C:\\project"]);
        expect(installDependencies).not.toHaveBeenCalled();
        expect(writeConfig).toHaveBeenCalled();
    });
    it("skips tailwind and tsconfig setup when not needed", async () => {
        const projectInfo = {
            ...baseProjectInfo,
            tailwind: true,
            typescript: false
        };
        directoryExists.mockResolvedValue(true);
        detectProject.mockResolvedValue(projectInfo);
        validateProject.mockResolvedValue({
            valid: true,
            errors: [],
            warnings: []
        });
        getConfigPath.mockReturnValue("C:\\project\\trix-ui.json");
        fileExists.mockResolvedValue(false);
        checkDependencies.mockResolvedValue({
            required: [],
            devDependencies: [],
            missing: []
        });
        createConfig.mockReturnValue(baseConfig);
        await initCommand.parseAsync(["node", "cli", "--cwd", "C:\\project"]);
        expect(setupTailwind).not.toHaveBeenCalled();
        expect(setupTypeScriptPaths).not.toHaveBeenCalled();
        expect(setupJavaScriptPaths).toHaveBeenCalledWith("C:\\project", projectInfo);
    });
    it("exits when Vite alias validation fails", async () => {
        const projectInfo = {
            ...baseProjectInfo,
            framework: "vite"
        };
        directoryExists.mockResolvedValue(true);
        detectProject.mockResolvedValue(projectInfo);
        validateProject.mockResolvedValue({
            valid: true,
            errors: [],
            warnings: []
        });
        getConfigPath.mockReturnValue("C:\\project\\trix-ui.json");
        fileExists.mockResolvedValue(false);
        setupTypeScriptPaths.mockResolvedValue(undefined);
        validateViteAliasSupport.mockRejectedValue(new Error("missing vite alias"));
        await initCommand.parseAsync(["node", "cli", "--cwd", "C:\\project"]);
        expect(validateViteAliasSupport).toHaveBeenCalledWith("C:\\project", projectInfo);
        expect(writeConfig).not.toHaveBeenCalled();
        expect(process.exit).toHaveBeenCalledWith(1);
    });
});
//# sourceMappingURL=init.test.js.map