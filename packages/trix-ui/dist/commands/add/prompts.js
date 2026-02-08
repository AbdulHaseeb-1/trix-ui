import prompts from "prompts";
export async function confirmInstallation(what) {
    const { confirmed } = await prompts({
        type: "confirm",
        name: "confirmed",
        message: `Install ${what}?`,
        initial: true
    });
    return confirmed;
}
export async function confirmOverwrite() {
    const { overwrite } = await prompts({
        type: "confirm",
        name: "overwrite",
        message: "Overwrite existing components?",
        initial: false
    });
    return overwrite;
}
export async function confirmDependencyInstallation(dependencies) {
    const { shouldInstall } = await prompts({
        type: "confirm",
        name: "shouldInstall",
        message: `Install ${dependencies.size} npm package${dependencies.size > 1 ? "s" : ""}?`,
        initial: true
    });
    return shouldInstall;
}
//# sourceMappingURL=prompts.js.map