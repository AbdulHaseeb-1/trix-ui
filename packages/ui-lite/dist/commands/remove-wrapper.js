import { Command } from "commander";
import { loadConfig } from "../lib/config.js";
import { loadLockfile, saveLockfile } from "../lib/lockfile.js";
import { getRegistryWrappers, loadRegistry } from "../lib/registry.js";
import { removeEntries } from "./shared/remove-entries.js";
export const removeWrapperCommand = new Command("remove-wrapper")
    .description("Remove wrappers from your project")
    .argument("<wrappers...>", "wrapper names")
    .option("--force", "remove files even if not tracked in lockfile")
    .action(async (wrappers, options) => {
    try {
        const cwd = process.cwd();
        const config = await loadConfig(cwd);
        const registry = await loadRegistry(config, cwd);
        const lockfile = await loadLockfile(cwd);
        const { removed, skipped } = await removeEntries({
            cwd,
            config,
            registryEntries: getRegistryWrappers(registry),
            lockEntries: lockfile.wrappers,
            names: wrappers,
            force: Boolean(options.force)
        });
        await saveLockfile(cwd, lockfile);
        if (removed.length) {
            console.log(`Removed wrappers: ${removed.join(", ")}`);
        }
        if (skipped.length) {
            console.log(`Skipped wrappers (not installed): ${skipped.join(", ")}`);
        }
    }
    catch (error) {
        console.error(error.message);
        process.exit(1);
    }
});
//# sourceMappingURL=remove-wrapper.js.map