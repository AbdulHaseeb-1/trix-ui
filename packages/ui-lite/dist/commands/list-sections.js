import { Command } from "commander";
import { loadConfig } from "../lib/config.js";
import { getRegistrySections, loadRegistry } from "../lib/registry.js";
import { listEntries } from "./shared/list-entries.js";
export const listSectionsCommand = new Command("list-sections")
    .description("List available sections in the registry")
    .action(async () => {
    try {
        const cwd = process.cwd();
        const config = await loadConfig(cwd);
        const registry = await loadRegistry(config, cwd);
        const sections = getRegistrySections(registry);
        listEntries({ entries: sections, emptyMessage: "No sections available." });
    }
    catch (error) {
        console.error(error.message);
        process.exit(1);
    }
});
//# sourceMappingURL=list-sections.js.map