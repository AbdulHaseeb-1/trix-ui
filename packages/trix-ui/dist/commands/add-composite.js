import path from "node:path";
import chalk from "chalk";
import { Command } from "commander";
import ora from "ora";
import { loadConfig } from "../lib/config.js";
import { directoryExists } from "../lib/fs.js";
import { loadLockfile, saveLockfile } from "../lib/lockfile.js";
import { logger } from "../lib/logger.js";
import { getRegistryComposites, loadRegistry } from "../lib/registry.js";
import { analyzeEntryDependencies, confirmOverwrite, createEmptyResult, displayInstallationPlan, displayResults, getEntryNames, installEntries, normalizeEntryNames, validateEntries } from "./shared/add-collection.js";
import { ensureProjectFiles } from "./add/project-files.js";
import { confirmDependencyInstallation, confirmInstallation } from "./add/prompts.js";
import { displayManualInstallInstructions } from "./add/ui.js";
import { installNpmDependencies } from "./add/install.js";
const COMPOSITE_LABELS = {
    entrySingular: "composite",
    entryPlural: "composites"
};
function toAddConfig(config) {
    return config;
}
export const addCompositeCommand = new Command("add-composite")
    .description("Add prebuilt composites to your project")
    .argument("<composites...>", "composite names (or 'all' to install everything)")
    .option("-f, --force", "overwrite existing files", false)
    .option("-y, --yes", "skip confirmation prompts", false)
    .option("-s, --silent", "suppress output messages", false)
    .option("-c, --cwd <path>", "working directory to add composites")
    .option("--skip-deps", "skip dependency installation", false)
    .action(async (composites, options) => {
    const spinner = options.silent ? null : ora({ color: "blue" });
    const shouldLog = !options.silent;
    const shouldPrompt = !options.yes && !options.silent;
    try {
        const cwd = path.resolve(options.cwd || process.cwd());
        if (shouldLog) {
            logger.info({ cwd }, "Adding composites");
        }
        if (!(await directoryExists(cwd))) {
            logger.error(`Directory does not exist: ${cwd}`);
            process.exit(1);
            return;
        }
        spinner?.start("Loading configuration...");
        const config = toAddConfig(await loadConfig(cwd));
        spinner?.succeed("Configuration loaded");
        spinner?.start("Loading registry and lockfile...");
        const registry = await loadRegistry(config, cwd);
        const lockfile = await loadLockfile(cwd);
        spinner?.succeed("Registry and lockfile loaded");
        const availableComposites = getRegistryComposites(registry);
        if (availableComposites.length === 0) {
            logger.error("No composites available in the registry.");
            process.exit(1);
            return;
        }
        let requestedComposites = normalizeEntryNames(composites);
        if (requestedComposites.length === 0) {
            logger.error("No composite names provided.");
            process.exit(1);
            return;
        }
        if (requestedComposites.includes("all")) {
            const allComposites = getEntryNames(availableComposites);
            if (shouldLog) {
                console.log(chalk.yellow(`\nThis will install ${allComposites.length} composites:`));
                console.log(chalk.gray(allComposites.join(", ")));
            }
            const shouldContinue = shouldPrompt
                ? await confirmInstallation(`all ${allComposites.length} composites`)
                : true;
            if (!shouldContinue) {
                logger.info("Installation cancelled");
                process.exit(0);
                return;
            }
            requestedComposites = allComposites;
        }
        spinner?.start("Validating composites...");
        const validation = validateEntries(requestedComposites, availableComposites);
        spinner?.stop();
        if (validation.invalid.length > 0) {
            logger.error("The following composites were not found:");
            validation.invalid.forEach((name) => logger.error(`  \u0007 ${name}`));
            if (validation.suggestions.length > 0 && shouldLog) {
                console.log(chalk.yellow("\nDid you mean:"));
                validation.suggestions.forEach((suggestion) => console.log(chalk.gray(`  \u0007 ${suggestion}`)));
            }
            process.exit(1);
            return;
        }
        spinner?.start("Analyzing dependencies...");
        const analysis = analyzeEntryDependencies(validation.valid, availableComposites, registry, lockfile, "composites");
        spinner?.stop();
        if (analysis.missingDependencies.length > 0) {
            logger.error("Registry is missing required component dependencies:");
            analysis.missingDependencies.forEach((name) => logger.error(`  \u0007 ${name}`));
            process.exit(1);
            return;
        }
        if (shouldLog) {
            displayInstallationPlan(analysis, options, COMPOSITE_LABELS);
        }
        let forceInstall = Boolean(options.force);
        if (analysis.conflicts.length > 0 && !forceInstall) {
            if (shouldLog) {
                logger.warn("The following composites or dependencies already exist:");
                analysis.conflicts.forEach((name) => logger.warn(`  \u0007 ${name}`));
            }
            if (options.yes) {
                forceInstall = true;
            }
            else if (shouldPrompt) {
                const shouldOverwrite = await confirmOverwrite(COMPOSITE_LABELS.entryPlural);
                if (!shouldOverwrite) {
                    logger.info("Installation cancelled");
                    process.exit(0);
                    return;
                }
                forceInstall = true;
            }
        }
        const installCount = forceInstall
            ? analysis.totalTargets
            : analysis.totalToInstall;
        if (shouldPrompt && installCount > 0) {
            const label = analysis.componentDependencies.length > 0
                ? `${installCount} item${installCount > 1 ? "s" : ""}`
                : `${installCount} ${COMPOSITE_LABELS.entrySingular}${installCount > 1 ? "s" : ""}`;
            const shouldInstall = await confirmInstallation(label);
            if (!shouldInstall) {
                logger.info("Installation cancelled");
                process.exit(0);
                return;
            }
        }
        spinner?.start("Verifying project setup...");
        await ensureProjectFiles(cwd, config);
        spinner?.succeed("Project setup verified");
        const dependenciesResult = analysis.componentDependencies.length > 0
            ? await installEntries(registry.components, analysis.componentDependencies, lockfile.components, {
                cwd,
                config,
                force: forceInstall,
                spinner,
                itemLabel: "component"
            })
            : createEmptyResult();
        const compositesResult = await installEntries(availableComposites, validation.valid, lockfile.composites, {
            cwd,
            config,
            force: forceInstall,
            spinner,
            itemLabel: "composite"
        });
        const npmDependencies = new Set();
        dependenciesResult.npmDependencies.forEach((dep) => npmDependencies.add(dep));
        compositesResult.npmDependencies.forEach((dep) => npmDependencies.add(dep));
        spinner?.start("Updating lockfile...");
        await saveLockfile(cwd, lockfile);
        spinner?.succeed("Lockfile updated");
        const combinedResult = {
            entries: compositesResult,
            dependencies: dependenciesResult,
            npmDependencies,
            conflicts: analysis.conflicts
        };
        if (npmDependencies.size > 0 && !options.skipDeps) {
            const shouldInstallDeps = shouldPrompt
                ? await confirmDependencyInstallation(npmDependencies)
                : true;
            if (shouldInstallDeps) {
                await installNpmDependencies({
                    cwd,
                    dependencies: npmDependencies,
                    spinner
                });
            }
            else {
                if (shouldLog) {
                    await displayManualInstallInstructions(npmDependencies, cwd);
                }
            }
        }
        else if (npmDependencies.size > 0 && shouldLog) {
            await displayManualInstallInstructions(npmDependencies, cwd);
        }
        if (shouldLog) {
            displayResults(combinedResult, { ...options, force: forceInstall }, COMPOSITE_LABELS);
        }
        if (compositesResult.failed.length > 0 || dependenciesResult.failed.length > 0) {
            process.exit(1);
            return;
        }
    }
    catch (error) {
        spinner?.fail("Installation failed");
        logger.error(error.message);
        if (process.env.DEBUG) {
            console.error(error);
        }
        process.exit(1);
        return;
    }
});
//# sourceMappingURL=add-composite.js.map