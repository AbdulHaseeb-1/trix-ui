import { Command } from "commander";
import { loadConfig } from "../lib/config.js";
import { loadLockfile, saveLockfile } from "../lib/lockfile.js";
import { getRegistrySections, loadRegistry } from "../lib/registry.js";
import { removeEntries } from "./shared/remove-entries.js";
export const removeSectionCommand = new Command("remove-section")
    .description("Remove sections from your project")
    .argument("<sections...>", "section names")
    .option("--force", "remove files even if not tracked in lockfile")
    .action(async (sections, options) => {
    try {
        const cwd = process.cwd();
        const config = await loadConfig(cwd);
        const registry = await loadRegistry(config, cwd);
        const lockfile = await loadLockfile(cwd);
        const { removed, skipped } = await removeEntries({
            cwd,
            config,
            registryEntries: getRegistrySections(registry),
            lockEntries: lockfile.sections,
            names: sections,
            force: Boolean(options.force)
        });
        await saveLockfile(cwd, lockfile);
        if (removed.length) {
            console.log(`Removed sections: ${removed.join(", ")}`);
        }
        if (skipped.length) {
            console.log(`Skipped sections (not installed): ${skipped.join(", ")}`);
        }
    }
    catch (error) {
        console.error(error.message);
        process.exit(1);
    }
});
//# sourceMappingURL=remove-section.js.map