import path from "node:path";
import { Command } from "commander";
import ora from "ora";
import prompts from "prompts";
import { getConfigPath, writeConfig } from "../../lib/config.js";
import { fileExists } from "../../lib/fs.js";
import { logger } from "../../lib/logger.js";
import { createConfig } from "./config.js";
import { checkDependencies, confirmInstallation, installDependencies, } from "./dependencies.js";
import { directoryExists } from "./filesystem.js";
import { detectProject, validateProject } from "./project.js";
import { setupGlobalStyles, setupTailwind } from "./tailwind.js";
import { setupTypeScriptPaths } from "./tsconfig.js";
import { displayProjectInfo, displaySuccessMessage } from "./ui.js";
export const initCommand = new Command("init")
    .description("Initialize a project for trix-ui artifacts")
    .option("-f, --force", "overwrite existing files", false)
    .option("-b, --barrel", "create components/ui/index.ts barrel file", false)
    .option("-c, --cwd <path>", "working directory to init project")
    .option("-y, --yes", "skip confirmation prompts", false)
    .option("-s, --silent", "suppress output messages", false)
    .action(async (options) => {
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
            const { overwrite } = await prompts({
                type: "confirm",
                name: "overwrite",
                message: "Configuration already exists. Do you want to overwrite it?",
                initial: false,
            });
            if (!overwrite) {
                logger.info("Initialization cancelled");
                process.exit(0);
            }
            shouldOverwriteConfig = true;
        }
        spinner?.start("Checking dependencies...");
        const dependencies = await checkDependencies(cwd, projectInfo);
        spinner?.stop();
        if (dependencies.missing.length > 0) {
            if (shouldLog) {
                logger.warn({ missing: dependencies.missing }, "Missing required dependencies detected");
            }
            const shouldInstall = options.yes
                ? true
                : await confirmInstallation(dependencies);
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
        spinner?.start("Setting up CSS variables...");
        await setupGlobalStyles(cwd, config, options);
        spinner?.succeed("CSS variables configured");
        if (projectInfo.typescript) {
            spinner?.start("Configuring TypeScript path aliases...");
            await setupTypeScriptPaths(cwd, projectInfo);
            spinner?.succeed("TypeScript path aliases configured");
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
    }
});
//# sourceMappingURL=command.js.map