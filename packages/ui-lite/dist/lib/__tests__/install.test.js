import path from "node:path";
import { describe, expect, it } from "vitest";
import { createTempDir, pathExists, removeDir, writeFile, writeJson } from "../../__tests__/helpers/fs.js";
import { installRegistryEntries } from "../install.js";
describe("install", () => {
    it("installs registry entries and updates lock entries", async () => {
        const cwd = await createTempDir("trix-ui-install-");
        try {
            const registryPath = path.join(cwd, "registry", "index.json");
            const templatesPath = path.join(cwd, "templates");
            await writeJson(registryPath, { version: 1, components: [] });
            await writeFile(path.join(templatesPath, "components", "ui", "button.tsx"), "export const button = () => null;");
            const lockEntries = {};
            const result = await installRegistryEntries({
                cwd,
                config: {
                    registry: { type: "local", path: "registry/index.json" },
                    typescript: true,
                    tailwind: true,
                    framework: "react",
                    barrel: false,
                    paths: {
                        components: "components/ui",
                        sections: "components/sections",
                        wrappers: "components/wrappers",
                        composites: "components/composites",
                        utils: "lib/utils.ts",
                        styles: "styles/globals.css"
                    }
                },
                entries: [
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
                names: ["button"],
                lockEntries,
                force: false,
                itemLabel: "component"
            });
            expect(result.installed).toEqual(["button"]);
            expect(await pathExists(path.join(cwd, "components", "ui", "button.tsx"))).toBe(true);
            expect(lockEntries.button).toBeDefined();
        }
        finally {
            await removeDir(cwd);
        }
    });
    it("skips install when target exists and force is false", async () => {
        const cwd = await createTempDir("trix-ui-install-");
        try {
            const registryPath = path.join(cwd, "registry", "index.json");
            await writeJson(registryPath, { version: 1, components: [] });
            await writeFile(path.join(cwd, "components", "ui", "button.tsx"), "existing");
            const lockEntries = {};
            const result = await installRegistryEntries({
                cwd,
                config: {
                    registry: { type: "local", path: "registry/index.json" },
                    typescript: true,
                    tailwind: true,
                    framework: "react",
                    barrel: false,
                    paths: {
                        components: "components/ui",
                        sections: "components/sections",
                        wrappers: "components/wrappers",
                        composites: "components/composites",
                        utils: "lib/utils.ts",
                        styles: "styles/globals.css"
                    }
                },
                entries: [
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
                names: ["button"],
                lockEntries,
                force: false,
                itemLabel: "component"
            });
            expect(result.skipped).toEqual(["button"]);
        }
        finally {
            await removeDir(cwd);
        }
    });
    it("rejects targets that escape the project root", async () => {
        const cwd = await createTempDir("trix-ui-install-");
        try {
            const registryPath = path.join(cwd, "registry", "index.json");
            await writeJson(registryPath, { version: 1, components: [] });
            const lockEntries = {};
            await expect(installRegistryEntries({
                cwd,
                config: {
                    registry: { type: "local", path: "registry/index.json" },
                    typescript: true,
                    tailwind: true,
                    framework: "react",
                    barrel: false,
                    paths: {
                        components: "components/ui",
                        sections: "components/sections",
                        wrappers: "components/wrappers",
                        composites: "components/composites",
                        utils: "lib/utils.ts",
                        styles: "styles/globals.css"
                    }
                },
                entries: [
                    {
                        name: "bad",
                        description: "Bad",
                        files: [
                            {
                                source: "components/ui/bad.tsx",
                                target: "../bad.tsx"
                            }
                        ]
                    }
                ],
                names: ["bad"],
                lockEntries,
                force: false,
                itemLabel: "component"
            })).rejects.toThrow(/outside of the root directory/i);
        }
        finally {
            await removeDir(cwd);
        }
    });
});
//# sourceMappingURL=install.test.js.map