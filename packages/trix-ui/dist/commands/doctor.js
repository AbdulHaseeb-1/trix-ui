import path from "node:path";
import { Command } from "commander";
import { loadConfig, getConfigPath } from "../lib/config.js";
import { fileExists } from "../lib/fs.js";
import { lockfileExists } from "../lib/lockfile.js";
import { loadRegistry } from "../lib/registry.js";
function resolveExpectedStylesPath(config) {
    return config.framework === "vite" ? "src/index.css" : config.paths.styles;
}
export const doctorCommand = new Command("doctor")
    .description("Check project setup and suggest fixes")
    .option("-c, --cwd <path>", "working directory to check")
    .action(async (options) => {
    const cwd = path.resolve(options.cwd || process.cwd());
    const issues = [];
    if (!(await fileExists(getConfigPath(cwd)))) {
        issues.push("Missing trix-ui.json. Run: trix-ui init");
    }
    let config;
    try {
        config = await loadConfig(cwd);
    }
    catch (error) {
        issues.push(error.message);
    }
    if (config) {
        const componentsDir = path.resolve(cwd, config.paths.components);
        if (!(await fileExists(componentsDir))) {
            issues.push(`Missing components directory: ${componentsDir}`);
        }
        const sectionsDir = path.resolve(cwd, config.paths.sections);
        if (!(await fileExists(sectionsDir))) {
            issues.push(`Missing sections directory: ${sectionsDir}`);
        }
        const wrappersDir = path.resolve(cwd, config.paths.wrappers);
        if (!(await fileExists(wrappersDir))) {
            issues.push(`Missing wrappers directory: ${wrappersDir}`);
        }
        const compositesDir = path.resolve(cwd, config.paths.composites);
        if (!(await fileExists(compositesDir))) {
            issues.push(`Missing composites directory: ${compositesDir}`);
        }
        const utilsPath = path.resolve(cwd, config.paths.utils);
        if (!(await fileExists(utilsPath))) {
            issues.push(`Missing utils file: ${utilsPath}`);
        }
        const stylesPath = path.resolve(cwd, resolveExpectedStylesPath(config));
        if (!(await fileExists(stylesPath))) {
            issues.push(`Missing styles file: ${stylesPath}`);
        }
        try {
            await loadRegistry(config, cwd);
        }
        catch (error) {
            issues.push(`Registry load failed: ${error.message}`);
        }
    }
    if (!(await lockfileExists(cwd))) {
        issues.push("Missing lockfile. Run: trix-ui init");
    }
    if (issues.length === 0) {
        console.log("All checks passed.");
        return;
    }
    console.log("Doctor found issues:");
    for (const issue of issues) {
        console.log(`- ${issue}`);
    }
    process.exit(1);
});
//# sourceMappingURL=doctor.js.map