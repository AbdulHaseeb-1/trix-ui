import path from "node:path";
import { describe, expect, it } from "vitest";
import { createTempDir, removeDir, writeJson } from "../../__tests__/helpers/fs.js";
import { loadRegistry } from "../registry.js";
describe("registry", () => {
    it("loads a valid local registry", async () => {
        const cwd = await createTempDir("trix-ui-registry-");
        try {
            const registryPath = path.join(cwd, "registry", "index.json");
            await writeJson(registryPath, {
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
            const config = {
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
                }
            };
            const registry = await loadRegistry(config, cwd);
            expect(registry.components).toHaveLength(1);
            expect(registry.components[0].name).toBe("button");
        }
        finally {
            await removeDir(cwd);
        }
    });
    it("rejects invalid registry format", async () => {
        const cwd = await createTempDir("trix-ui-registry-");
        try {
            const registryPath = path.join(cwd, "registry", "index.json");
            await writeJson(registryPath, {
                version: 1,
                sections: []
            });
            const config = {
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
                }
            };
            await expect(loadRegistry(config, cwd)).rejects.toThrow(/missing 'components' array/i);
        }
        finally {
            await removeDir(cwd);
        }
    });
});
//# sourceMappingURL=registry.test.js.map