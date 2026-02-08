import path from "node:path";
import { execa } from "execa";
import { installRegistryEntries } from "../../lib/install.js";
import { writeFileSafe } from "../../lib/fs.js";
import { logger } from "../../lib/logger.js";
import { inferScriptExtension } from "./config.js";
import { detectPackageManager } from "./package-manager.js";
export async function installComponents(options) {
    const { cwd, config, registry, lockfile, components, conflicts, force, spinner } = options;
    const installed = [];
    const skipped = [];
    const failed = [];
    const npmDependencies = new Set();
    let currentIndex = 0;
    const total = components.length;
    for (const componentName of components) {
        currentIndex += 1;
        try {
            if (spinner) {
                spinner.text = `Installing ${componentName} (${currentIndex}/${total})...`;
            }
            const result = await installRegistryEntries({
                cwd,
                config,
                entries: registry.components,
                names: [componentName],
                lockEntries: lockfile.components,
                force,
                itemLabel: "component"
            });
            if (result.installed.length > 0) {
                installed.push(...result.installed);
            }
            if (result.skipped.length > 0) {
                skipped.push(...result.skipped);
            }
            result.npmDependencies.forEach((dep) => npmDependencies.add(dep));
        }
        catch (error) {
            failed.push(componentName);
            logger.error(`Failed to install ${componentName}: ${error.message}`);
        }
    }
    return {
        installed,
        skipped,
        failed,
        npmDependencies,
        conflicts
    };
}
export async function updateBarrelFile(options) {
    const { cwd, config, lockfile } = options;
    const ext = inferScriptExtension(config);
    const barrelPath = path.resolve(cwd, config.paths.components, `index.${ext}`);
    const components = Object.keys(lockfile.components).sort();
    const exports = components
        .map((name) => `export { ${name} } from "./${name}"`)
        .join("\n");
    const content = `// Auto-generated barrel file
// This file exports all components from this directory

${exports}
`;
    await writeFileSafe(barrelPath, content, true);
}
export async function installNpmDependencies(options) {
    const { cwd, dependencies, spinner } = options;
    const packageManager = await detectPackageManager(cwd);
    const installCmd = packageManager === "npm" ? "install" : "add";
    try {
        spinner?.start(`Installing ${dependencies.size} npm package${dependencies.size > 1 ? "s" : ""}...`);
        await execa(packageManager, [installCmd, ...Array.from(dependencies)], { cwd });
        spinner?.succeed("NPM packages installed");
    }
    catch (error) {
        spinner?.fail("Failed to install npm packages");
        throw new Error(`Failed to install dependencies: ${error.message}`);
    }
}
//# sourceMappingURL=install.js.map