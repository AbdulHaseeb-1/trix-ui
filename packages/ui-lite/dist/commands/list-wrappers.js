import { Command } from "commander";
import { loadConfig } from "../lib/config.js";
import { getRegistryWrappers, loadRegistry } from "../lib/registry.js";
import { listEntries } from "./shared/list-entries.js";
export const listWrappersCommand = new Command("list-wrappers")
    .description("List available wrappers in the registry")
    .action(async () => {
    try {
        const cwd = process.cwd();
        const config = await loadConfig(cwd);
        const registry = await loadRegistry(config, cwd);
        const wrappers = getRegistryWrappers(registry);
        listEntries({ entries: wrappers, emptyMessage: "No wrappers available." });
    }
    catch (error) {
        console.error(error.message);
        process.exit(1);
    }
});
//# sourceMappingURL=list-wrappers.js.map