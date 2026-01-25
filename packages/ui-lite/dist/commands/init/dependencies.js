import { execa } from "execa";
import prompts from "prompts";
import { collectDependencies, readPackageJson } from "./package-json.js";
export async function checkDependencies(cwd, projectInfo) {
    const packageJson = await readPackageJson(cwd);
    const allDeps = collectDependencies(packageJson);
    const required = [];
    const devDependencies = projectInfo.tailwind
        ? []
        : ["tailwindcss", "@tailwindcss/postcss"];
    const missing = [
        ...required.filter((dep) => !allDeps[dep]),
        ...devDependencies.filter((dep) => !allDeps[dep])
    ];
    return {
        required,
        devDependencies,
        missing
    };
}
export async function confirmInstallation(dependencies) {
    const { shouldInstall } = await prompts({
        type: "confirm",
        name: "shouldInstall",
        message: `Install missing dependencies? (${dependencies.missing.join(", ")})`,
        initial: true
    });
    return shouldInstall;
}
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