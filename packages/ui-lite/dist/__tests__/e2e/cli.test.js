import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { execa } from "execa";
import { createTempDir, pathExists, removeDir, writeFile, writeJson } from "../helpers/fs.js";
async function setupLocalRegistry(cwd) {
    await writeJson(path.join(cwd, "registry", "index.json"), {
        version: 1,
        components: [
            {
                name: "button",
                description: "Button",
                files: [
                    {
                        source: "components/ui/button.tsx",
                        target: "{{components}}/button.tsx"
                    }
                ]
            }
        ]
    });
    await writeFile(path.join(cwd, "templates", "components", "ui", "button.tsx"), "export const Button = () => null;");
    await writeFile(path.join(cwd, "templates", "lib", "utils.ts"), "export const cn = () => \"\";");
    await writeFile(path.join(cwd, "templates", "styles", "globals.css"), ":root { --background: #fff; }");
}
describe("cli e2e", () => {
    it("runs add command via node process", async () => {
        const cwd = await createTempDir("trix-ui-e2e-");
        try {
            await setupLocalRegistry(cwd);
            await writeJson(path.join(cwd, "trix-ui.json"), {
                registry: {
                    type: "local",
                    path: "registry/index.json"
                },
                paths: {
                    components: "components/ui",
                    sections: "components/sections",
                    wrappers: "components/wrappers",
                    composites: "components/composites",
                    utils: "lib/utils.ts",
                    styles: "styles/globals.css"
                },
                barrel: false
            });
            const packageRoot = fileURLToPath(new URL("../../..", import.meta.url));
            const cliPath = fileURLToPath(new URL("../../index.ts", import.meta.url));
            const result = await execa(process.execPath, [
                "--import",
                "tsx",
                cliPath,
                "add",
                "button",
                "--cwd",
                cwd,
                "--yes",
                "--skip-deps"
            ], { cwd: packageRoot });
            expect(result.exitCode).toBe(0);
            expect(await pathExists(path.join(cwd, "components", "ui", "button.tsx"))).toBe(true);
        }
        finally {
            await removeDir(cwd);
        }
    });
});
//# sourceMappingURL=cli.test.js.map