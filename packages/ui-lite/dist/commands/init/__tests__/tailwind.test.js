import fs from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createTempDir, pathExists, removeDir, writeFile } from "../../../__tests__/helpers/fs.js";
import { setupGlobalStyles, setupTailwind } from "../tailwind.js";
const baseConfig = {
    typescript: true,
    tailwind: true,
    framework: "react",
    barrel: false,
    registry: { type: "bundled" },
    paths: {
        components: "components/ui",
        sections: "components/sections",
        wrappers: "components/wrappers",
        composites: "components/composites",
        utils: "lib/utils.ts",
        styles: "globals.css"
    }
};
describe("tailwind setup", () => {
    it("writes postcss config when setting up tailwind", async () => {
        const cwd = await createTempDir("trix-ui-tailwind-");
        try {
            const projectInfo = {
                framework: "react",
                typescript: true,
                tailwind: false,
                packageManager: "npm",
                srcDir: false,
                appDir: false,
                pagesDir: false,
                hasComponents: false
            };
            await setupTailwind(cwd, projectInfo, { force: false });
            expect(await pathExists(path.join(cwd, "postcss.config.js"))).toBe(true);
        }
        finally {
            await removeDir(cwd);
        }
    });
    it("preserves existing styles when variables already exist and not forced", async () => {
        const cwd = await createTempDir("trix-ui-tailwind-");
        try {
            const stylesPath = path.join(cwd, baseConfig.paths.styles);
            await writeFile(stylesPath, ":root { --background: #fff; }");
            await setupGlobalStyles(cwd, baseConfig, { force: false });
            const content = await fs.readFile(stylesPath, "utf-8");
            expect(content).toContain("--background");
        }
        finally {
            await removeDir(cwd);
        }
    });
});
//# sourceMappingURL=tailwind.test.js.map