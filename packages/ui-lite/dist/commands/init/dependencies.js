import { execa } from "execa";
import prompts from "prompts";
import { collectDependencies, readPackageJson } from "./package-json.js";
function parseMajorVersion(value) {
    const match = value.match(/(\d+)/);
    if (!match) {
        return null;
    }
    const parsed = Number.parseInt(match[1], 10);
    return Number.isFinite(parsed) ? parsed : null;
}
/**
 * Determine which packages init expects and which are missing from the project.
 *
 * The list is intentionally small and framework-aware (e.g. Vite gets
 * `vite-tsconfig-paths`; projects without Tailwind get Tailwind + PostCSS).
 */
export async function checkDependencies(cwd, projectInfo) {
    const packageJson = await readPackageJson(cwd);
    const allDeps = collectDependencies(packageJson);
    const required = ["clsx", "tailwind-merge"];
    const devDependencies = projectInfo.tailwind
        ? []
        : ["tailwindcss", "@tailwindcss/postcss"];
    if (projectInfo.framework === "vite") {
        devDependencies.push("vite-tsconfig-paths");
    }
    const missing = [
        ...required.filter((dep) => !allDeps[dep]),
        ...devDependencies.filter((dep) => !allDeps[dep])
    ];
    const tailwindRange = packageJson.devDependencies?.tailwindcss ?? packageJson.dependencies?.tailwindcss;
    const tailwindMajor = typeof tailwindRange === "string" ? parseMajorVersion(tailwindRange) : null;
    const shouldUpgradeTailwind = !projectInfo.tailwind && tailwindMajor !== null && tailwindMajor < 4;
    if (shouldUpgradeTailwind && !missing.includes("tailwindcss")) {
        missing.push("tailwindcss");
    }
    return {
        required,
        devDependencies,
        missing
    };
}
/**
 * Ask the user whether missing dependencies should be installed.
 *
 * `--yes` callers should skip this and install automatically.
 */
export async function confirmInstallation(dependencies) {
    const { shouldInstall } = await prompts({
        type: "confirm",
        name: "shouldInstall",
        message: `Install missing dependencies? (${dependencies.missing.join(", ")})`,
        initial: true
    });
    return shouldInstall;
}
/**
 * Install missing runtime and dev dependencies with the project's package manager.
 *
 * Uses the shared spinner (when provided) for consistent CLI output. Throws if
 * the install command fails so the caller can exit with a clear status code.
 */
export async function installDependencies(cwd, projectInfo, dependencies, spinner) {
    const requiredMissing = dependencies.missing.filter((dep) => dependencies.required.includes(dep));
    const devMissing = dependencies.missing.filter((dep) => dependencies.devDependencies.includes(dep));
    const pm = projectInfo.packageManager;
    const installCmd = pm === "npm" ? "install" : "add";
    try {
        if (requiredMissing.length > 0) {
            spinner?.start(`Installing dependencies with ${pm}...`);
            await execa(pm, [installCmd, ...requiredMissing], { cwd });
            spinner?.succeed("Dependencies installed");
        }
        if (devMissing.length > 0) {
            spinner?.start(`Installing dev dependencies with ${pm}...`);
            const devFlag = pm === "npm" ? "--save-dev" : "-D";
            await execa(pm, [installCmd, devFlag, ...devMissing], { cwd });
            spinner?.succeed("Dev dependencies installed");
        }
    }
    catch (error) {
        spinner?.fail("Failed to install dependencies");
        throw new Error(`Failed to install dependencies: ${error.message}`);
    }
}
//# sourceMappingURL=dependencies.js.map