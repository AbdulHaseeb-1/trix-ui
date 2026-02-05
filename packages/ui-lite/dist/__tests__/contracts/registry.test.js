import { describe, expect, it } from "vitest";
import { createTempDir, pathExists, removeDir } from "../helpers/fs.js";
import { DEFAULT_CONFIG } from "../../lib/config.js";
import { getBundledTemplatesPath, resolveTargetPath, resolveTemplatePath } from "../../lib/paths.js";
import { loadBundledRegistry } from "../../lib/registry.js";
describe("registry contracts", () => {
    it("registry entries map to existing templates and valid targets", async () => {
        const cwd = await createTempDir("trix-ui-registry-");
        try {
            const registry = await loadBundledRegistry();
            const templatesRoot = getBundledTemplatesPath();
            const componentNames = new Set(registry.components.map((item) => item.name));
            const collections = [
                { label: "component", items: registry.components },
                { label: "section", items: registry.sections ?? [] },
                { label: "wrapper", items: registry.wrappers ?? [] },
                { label: "composite", items: registry.composites ?? [] }
            ];
            for (const collection of collections) {
                const names = new Set();
                for (const item of collection.items) {
                    expect(names.has(item.name)).toBe(false);
                    names.add(item.name);
                    for (const file of item.files) {
                        const sourcePath = resolveTemplatePath(file.source, templatesRoot);
                        expect(await pathExists(sourcePath)).toBe(true);
                        const targetPath = resolveTargetPath(cwd, file.target, DEFAULT_CONFIG.paths);
                        expect(targetPath.startsWith(cwd)).toBe(true);
                    }
                    const localDeps = item.dependencies?.local ?? [];
                    for (const dep of localDeps) {
                        expect(componentNames.has(dep)).toBe(true);
                    }
                }
            }
        }
        finally {
            await removeDir(cwd);
        }
    });
});
//# sourceMappingURL=registry.test.js.map