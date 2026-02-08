import path from "node:path";
import { Command } from "commander";
import { loadConfig } from "../lib/config.js";
import { loadLockfile, saveLockfile } from "../lib/lockfile.js";
import { getRegistryComposites, getRegistrySections, getRegistryWrappers, loadRegistry } from "../lib/registry.js";
import { removeEntries } from "./shared/remove-entries.js";
function toNameList(value) {
    if (!value) {
        return [];
    }
    return Array.isArray(value) ? value : [value];
}
export const removeCommand = new Command("remove")
    .description("Remove components, sections, wrappers, or composites from your project")
    .argument("[components...]", "component names")
    .option("--force", "remove files even if not tracked in lockfile")
    .option("-c, --cwd <path>", "working directory to remove items")
    .option("-s, --section <sections...>", "remove sections")
    .option("-w, --wrapper <wrappers...>", "remove wrappers")
    .option("--composite <composites...>", "remove composites")
    .action(async (components, options) => {
    try {
        const sectionNames = toNameList(options.section);
        const wrapperNames = toNameList(options.wrapper);
        const compositeNames = toNameList(options.composite);
        const hasSections = sectionNames.length > 0;
        const hasWrappers = wrapperNames.length > 0;
        const hasComposites = compositeNames.length > 0;
        const hasComponents = components.length > 0;
        const selectedTypes = [hasComponents, hasSections, hasWrappers, hasComposites]
            .filter(Boolean)
            .length;
        if (selectedTypes === 0) {
            console.error("Provide component names or use --section/--wrapper/--composite.");
            process.exit(1);
            return;
        }
        if (selectedTypes > 1) {
            console.error("Choose only one target type: components (positional), --section, --wrapper, or --composite.");
            process.exit(1);
            return;
        }
        const cwd = path.resolve(options.cwd || process.cwd());
        const config = await loadConfig(cwd);
        const registry = await loadRegistry(config, cwd);
        const lockfile = await loadLockfile(cwd);
        const targetLabel = hasSections
            ? "sections"
            : hasWrappers
                ? "wrappers"
                : hasComposites
                    ? "composites"
                    : "components";
        const registryEntries = hasSections
            ? getRegistrySections(registry)
            : hasWrappers
                ? getRegistryWrappers(registry)
                : hasComposites
                    ? getRegistryComposites(registry)
                    : registry.components;
        const lockEntries = hasSections
            ? lockfile.sections
            : hasWrappers
                ? lockfile.wrappers
                : hasComposites
                    ? lockfile.composites
                    : lockfile.components;
        const names = hasSections
            ? sectionNames
            : hasWrappers
                ? wrapperNames
                : hasComposites
                    ? compositeNames
                    : components;
        const { removed, skipped } = await removeEntries({
            cwd,
            config,
            registryEntries,
            lockEntries,
            names,
            force: Boolean(options.force)
        });
        await saveLockfile(cwd, lockfile);
        if (removed.length) {
            console.log(`Removed ${targetLabel}: ${removed.join(", ")}`);
        }
        if (skipped.length) {
            console.log(`Skipped ${targetLabel} (not installed): ${skipped.join(", ")}`);
        }
    }
    catch (error) {
        console.error(error.message);
        process.exit(1);
    }
});
//# sourceMappingURL=remove.js.map