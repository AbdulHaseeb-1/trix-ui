#!/usr/bin/env node
import { Command } from "commander";
import { createRequire } from "node:module";
import { addCommand } from "./commands/add.js";
import { addCompositeCommand } from "./commands/add-composite.js";
// import { addSectionCommand } from "./commands/add-section.js"
import { addWrapperCommand } from "./commands/add-wrapper.js";
import { buildCommand } from "./commands/build.js";
import { doctorCommand } from "./commands/doctor.js";
import { initCommand } from "./commands/init.js";
import { listCommand } from "./commands/list.js";
import { removeCommand } from "./commands/remove.js";
const require = createRequire(import.meta.url);
const packageJson = require("../package.json");
process.on("SIGINT", () => process.exit(0));
process.on("SIGTERM", () => process.exit(0));
const program = new Command()
    .name("trix-ui")
    .description("Trix UI registry CLI")
    .version(packageJson.version ?? "0.0.0", "-v, --version", "display version");
program.addCommand(initCommand);
program.addCommand(addCommand);
program.addCommand(addCompositeCommand);
// program.addCommand(addSectionCommand)
program.addCommand(addWrapperCommand);
program.addCommand(buildCommand);
program.addCommand(removeCommand);
program.addCommand(listCommand);
program.addCommand(doctorCommand);
program.parse();
//# sourceMappingURL=index.js.map