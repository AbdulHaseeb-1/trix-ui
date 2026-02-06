import path from "node:path";
import { Command } from "commander";
import ora from "ora";
import prompts from "prompts";
import { getConfigPath, writeConfig } from "../../lib/config.js";
import { fileExists } from "../../lib/fs.js";
import { logger } from "../../lib/logger.js";
import { createEmptyLockfile, lockfileExists, saveLockfile } from "../../lib/lockfile.js";
import { createConfig } from "./config.js";
import { checkDependencies, confirmInstallation, installDependencies, } from "./dependencies.js";
import { directoryExists } from "./filesystem.js";
import { detectProject, validateProject } from "./project.js";
import { ensureInitProjectFiles } from "./project-files.js";
import { setupGlobalStyles, setupTailwind } from "./tailwind.js";
import { ensureGlobalStyleImport } from "./style-imports.js";
import { setupJavaScriptPaths, setupTypeScriptPaths } from "./tsconfig.js";
import { validateViteAliasSupport } from "./vite.js";
import { displayProjectInfo, displaySuccessMessage } from "./ui.js";
/**
 * Run the `trix-ui init` workflow.
 *
 * Detects and validates the target project, scaffolds Tailwind/global styles,
 * wires up path aliases, and writes the `trix-ui` config into `cwd`.
 *
 * This handler intentionally calls `process.exit()` on fatal errors so shells
 * and CI receive a predictable status code.
 */
async function handleInitCommand(options) {
    const spinner = options.silent ? null : ora({ color: "blue" });
    const shouldLog = !options.silent;
    const forceOverwrite = Boolean(options.force);
    try {
        const cwd = path.resolve(options.cwd || process.cwd());
        if (shouldLog) {
            logger.info({ cwd }, "Initializing trix-ui");
        }
        if (!(await directoryExists(cwd))) {
            logger.error(`Directory does not exist: ${cwd}`);
            process.exit(1);
            return;
        }
        spinner?.start("Detecting project configuration...");
        const projectInfo = await detectProject(cwd);
        spinner?.succeed("Project detected");
        spinner?.start("Validating project setup...");
        const validation = await validateProject(cwd, projectInfo);
        spinner?.stop();
        if (!validation.valid) {
            logger.error({ errors: validation.errors }, "Project does not meet init requirements");
            process.exit(1);
            return;
        }
        if (validation.warnings.length > 0 && shouldLog) {
            logger.warn({ warnings: validation.warnings }, "Validation warnings");
        }
        if (!options.silent) {
            displayProjectInfo(projectInfo);
        }
        const configPath = getConfigPath(cwd);
        const configExists = await fileExists(configPath);
        let shouldOverwriteConfig = forceOverwrite;
        if (configExists && !options.force) {
            if (options.yes) {
                shouldOverwriteConfig = true;
            }
            else if (options.silent) {
                logger.error("Configuration already exists. Use --force or --yes to overwrite.");
                process.exit(1);
                return;
            }
            else {
                const { overwrite } = await prompts({
                    type: "confirm",
                    name: "overwrite",
                    message: "Configuration already exists. Do you want to overwrite it?",
                    initial: false,
                });
                if (!overwrite) {
                    logger.info("Initialization cancelled");
                    process.exit(0);
                    return;
                }
                shouldOverwriteConfig = true;
            }
        }
        if (projectInfo.framework === "vite") {
            spinner?.start("Validating Vite alias configuration...");
            if (projectInfo.typescript) {
                await setupTypeScriptPaths(cwd, projectInfo);
            }
            else {
                await setupJavaScriptPaths(cwd, projectInfo);
            }
            await validateViteAliasSupport(cwd, projectInfo);
            spinner?.succeed("Vite alias configuration validated");
        }
        spinner?.start("Checking dependencies...");
        const dependencies = await checkDependencies(cwd, projectInfo);
        spinner?.stop();
        if (dependencies.missing.length > 0) {
            if (shouldLog) {
                logger.warn({ missing: dependencies.missing }, "Missing required dependencies detected");
            }
            let shouldInstall = false;
            if (options.yes) {
                shouldInstall = true;
            }
            else if (options.silent) {
                logger.error(`Missing dependencies: ${dependencies.missing.join(", ")}. Install them manually or re-run with --yes to install automatically.`);
                process.exit(1);
                return;
            }
            else {
                shouldInstall = await confirmInstallation(dependencies);
            }
            if (shouldInstall) {
                await installDependencies(cwd, projectInfo, dependencies, spinner);
            }
            else if (shouldLog) {
                logger.warn({ missing: dependencies.missing }, "Skipping dependency installation. Some features may not work properly.");
            }
        }
        if (!projectInfo.tailwind) {
            spinner?.start("Setting up Tailwind CSS...");
            await setupTailwind(cwd, projectInfo, options);
            spinner?.succeed("Tailwind CSS configured");
            projectInfo.tailwind = true;
        }
        spinner?.start("Creating configuration...");
        const config = createConfig(projectInfo, options);
        await writeConfig(cwd, config, shouldOverwriteConfig);
        spinner?.succeed("Configuration created");
        spinner?.start("Preparing project files...");
        await ensureInitProjectFiles(cwd, config, projectInfo, options);
        spinner?.succeed("Project files prepared");
        spinner?.start("Setting up CSS variables...");
        await setupGlobalStyles(cwd, config, options);
        spinner?.succeed("CSS variables configured");
        spinner?.start("Wiring global styles import...");
        await ensureGlobalStyleImport(cwd, projectInfo, config, options);
        spinner?.succeed("Global styles import configured");
        if (projectInfo.framework !== "vite") {
            if (projectInfo.typescript) {
                spinner?.start("Validating TypeScript path alias...");
                await setupTypeScriptPaths(cwd, projectInfo);
                spinner?.succeed("TypeScript path alias validated");
            }
            else {
                spinner?.start("Validating JavaScript path alias...");
                await setupJavaScriptPaths(cwd, projectInfo);
                spinner?.succeed("JavaScript path alias validated");
            }
        }
        if (!(await lockfileExists(cwd))) {
            spinner?.start("Creating lockfile...");
            await saveLockfile(cwd, createEmptyLockfile());
            spinner?.succeed("Lockfile created");
        }
        if (!options.silent) {
            displaySuccessMessage(projectInfo, config);
        }
    }
    catch (error) {
        spinner?.fail("Initialization failed");
        logger.error(error.message);
        if (process.env.DEBUG) {
            console.error(error);
        }
        process.exit(1);
        return;
    }
}
/**
 * Commander definition for the `trix-ui init` CLI command.
 *
 * The command wiring (flags/help) lives here; the implementation lives in
 * `handleInitCommand()`.
 */
export const initCommand = new Command("init")
    .description("Initialize a project for trix-ui artifacts")
    .option("-f, --force", "overwrite existing files", false)
    .option("-b, --barrel", "create components/ui/index.ts barrel file", false)
    .option("-c, --cwd <path>", "working directory to init project")
    .option("-y, --yes", "skip confirmation prompts", false)
    .option("-s, --silent", "suppress output messages", false)
    .action(handleInitCommand);
//# sourceMappingURL=command.js.map