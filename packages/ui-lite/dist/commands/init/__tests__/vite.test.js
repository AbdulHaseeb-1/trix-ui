import path from "node:path";
import { describe, expect, it } from "vitest";
import { createTempDir, removeDir, writeFile } from "../../../__tests__/helpers/fs.js";
import { validateViteAliasSupport } from "../vite.js";
const viteProjectInfo = {
    framework: "vite",
    typescript: true,
    tailwind: true,
    packageManager: "npm",
    srcDir: true,
    appDir: false,
    pagesDir: false,
    hasComponents: false
};
describe("vite alias validation", () => {
    it("throws with guidance when Vite config is missing", async () => {
        const cwd = await createTempDir("trix-ui-vite-");
        try {
            await expect(validateViteAliasSupport(cwd, viteProjectInfo)).rejects.toThrow("ui.shadcn.com/docs/installation/vite");
        }
        finally {
            await removeDir(cwd);
        }
    });
    it("throws when Vite config exists but @ alias is missing", async () => {
        const cwd = await createTempDir("trix-ui-vite-");
        try {
            await writeFile(path.join(cwd, "vite.config.ts"), "export default {}");
            await expect(validateViteAliasSupport(cwd, viteProjectInfo)).rejects.toThrow("Missing Vite alias");
        }
        finally {
            await removeDir(cwd);
        }
    });
    it("passes when Vite config defines an @ alias", async () => {
        const cwd = await createTempDir("trix-ui-vite-");
        try {
            await writeFile(path.join(cwd, "vite.config.ts"), `export default {
  resolve: {
    alias: {
      "@": "/src"
    }
  }
}`);
            await expect(validateViteAliasSupport(cwd, viteProjectInfo)).resolves.toBeUndefined();
        }
        finally {
            await removeDir(cwd);
        }
    });
    it("passes when Vite config enables vite-tsconfig-paths", async () => {
        const cwd = await createTempDir("trix-ui-vite-");
        try {
            await writeFile(path.join(cwd, "vite.config.ts"), `import tsconfigPaths from "vite-tsconfig-paths"

export default {
  plugins: [tsconfigPaths()]
}`);
            await expect(validateViteAliasSupport(cwd, viteProjectInfo)).resolves.toBeUndefined();
        }
        finally {
            await removeDir(cwd);
        }
    });
});
//# sourceMappingURL=vite.test.js.map