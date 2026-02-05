import fs from "node:fs/promises";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import "../../commands/__tests__/cli-mocks.js";
import { createTempDir, pathExists, removeDir, writeFile, writeJson } from "../helpers/fs.js";
import { addCommand } from "../../commands/add.js";
import { addCompositeCommand } from "../../commands/add-composite.js";
import { addSectionCommand } from "../../commands/add-section.js";
import { addWrapperCommand } from "../../commands/add-wrapper.js";
import { doctorCommand } from "../../commands/doctor.js";
import { initCommand } from "../../commands/init.js";
import { listCommand } from "../../commands/list.js";
import { removeCommand } from "../../commands/remove.js";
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
        ],
        sections: [
            {
                name: "hero",
                description: "Hero",
                files: [
                    {
                        source: "sections/hero.tsx",
                        target: "{{sections}}/hero.tsx"
                    }
                ],
                dependencies: {
                    local: ["button"]
                }
            }
        ],
        wrappers: [
            {
                name: "glow-wrapper",
                description: "Glow",
                files: [
                    {
                        source: "wrappers/glow-wrapper.tsx",
                        target: "{{wrappers}}/glow-wrapper.tsx"
                    }
                ]
            }
        ],
        composites: [
            {
                name: "marketing-stack",
                description: "Marketing stack",
                files: [
                    {
                        source: "composites/marketing-stack.tsx",
                        target: "{{composites}}/marketing-stack.tsx"
                    }
                ],
                dependencies: {
                    local: ["button"]
                }
            }
        ]
    });
    await writeFile(path.join(cwd, "templates", "components", "ui", "button.tsx"), "export const Button = () => null;");
    await writeFile(path.join(cwd, "templates", "sections", "hero.tsx"), "export const Hero = () => null;");
    await writeFile(path.join(cwd, "templates", "wrappers", "glow-wrapper.tsx"), "export const GlowWrapper = ({ children }) => children;");
    await writeFile(path.join(cwd, "templates", "composites", "marketing-stack.tsx"), "export const MarketingStack = () => null;");
    await writeFile(path.join(cwd, "templates", "lib", "utils.ts"), "export const cn = (...args: string[]) => args.join(\" \");");
    await writeFile(path.join(cwd, "templates", "styles", "globals.css"), ":root { --background: #fff; }");
}
async function setupProjectConfig(cwd) {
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
}
describe("integration CLI flows", () => {
    it("initializes project and installs/removes entries", async () => {
        const cwd = await createTempDir("trix-ui-int-");
        try {
            await writeJson(path.join(cwd, "package.json"), {
                name: "demo",
                dependencies: {
                    react: "18.2.0",
                    "react-dom": "18.2.0",
                    tailwindcss: "4.1.0",
                    "@tailwindcss/postcss": "0.0.0"
                }
            });
            await writeFile(path.join(cwd, "tsconfig.json"), `{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"]
    }
  }
}`);
            await initCommand.parseAsync(["node", "cli", "--cwd", cwd, "--yes"]);
            expect(await pathExists(path.join(cwd, "trix-ui.json"))).toBe(true);
            expect(await pathExists(path.join(cwd, ".ui", "lock.json"))).toBe(true);
            expect(await pathExists(path.join(cwd, "globals.css"))).toBe(true);
            await setupLocalRegistry(cwd);
            await setupProjectConfig(cwd);
            await addCommand.parseAsync([
                "node",
                "cli",
                "button",
                "--cwd",
                cwd,
                "--yes",
                "--skip-deps"
            ]);
            expect(await pathExists(path.join(cwd, "components", "ui", "button.tsx"))).toBe(true);
            await addSectionCommand.parseAsync([
                "node",
                "cli",
                "hero",
                "--cwd",
                cwd,
                "--yes",
                "--skip-deps"
            ]);
            expect(await pathExists(path.join(cwd, "components", "sections", "hero.tsx"))).toBe(true);
            await addWrapperCommand.parseAsync([
                "node",
                "cli",
                "glow-wrapper",
                "--cwd",
                cwd,
                "--yes",
                "--skip-deps"
            ]);
            expect(await pathExists(path.join(cwd, "components", "wrappers", "glow-wrapper.tsx"))).toBe(true);
            await addCompositeCommand.parseAsync([
                "node",
                "cli",
                "marketing-stack",
                "--cwd",
                cwd,
                "--yes",
                "--skip-deps"
            ]);
            expect(await pathExists(path.join(cwd, "components", "composites", "marketing-stack.tsx"))).toBe(true);
            const logSpy = vi.spyOn(console, "log").mockImplementation(() => undefined);
            await listCommand.parseAsync(["node", "cli", "--cwd", cwd, "--type", "sections"]);
            logSpy.mockRestore();
            await doctorCommand.parseAsync(["node", "cli", "--cwd", cwd]);
            await removeCommand.parseAsync([
                "node",
                "cli",
                "--section",
                "hero",
                "--cwd",
                cwd
            ]);
            expect(await pathExists(path.join(cwd, "components", "sections", "hero.tsx"))).toBe(false);
            const lockfile = JSON.parse(await fs.readFile(path.join(cwd, ".ui", "lock.json"), "utf-8"));
            expect(lockfile.components?.button).toBeDefined();
        }
        finally {
            await removeDir(cwd);
        }
    });
});
//# sourceMappingURL=commands.integration.test.js.map