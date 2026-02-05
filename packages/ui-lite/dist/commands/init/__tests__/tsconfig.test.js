import fs from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createTempDir, removeDir, writeFile } from "../../../__tests__/helpers/fs.js";
import { setupTypeScriptPaths } from "../tsconfig.js";
describe("tsconfig setup", () => {
    it("throws with guidance when alias is missing", async () => {
        const cwd = await createTempDir("trix-ui-tsconfig-");
        try {
            const tsconfigPath = path.join(cwd, "tsconfig.json");
            const original = `{
  // comment
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      // trailing comment
    },
  },
}`;
            await writeFile(tsconfigPath, original);
            const projectInfo = {
                framework: "next",
                typescript: true,
                tailwind: true,
                packageManager: "npm",
                srcDir: false,
                appDir: false,
                pagesDir: false,
                hasComponents: false
            };
            await expect(setupTypeScriptPaths(cwd, projectInfo)).rejects.toThrow("nextjs.org/docs");
            const content = await fs.readFile(tsconfigPath, "utf-8");
            expect(content).toContain("// comment");
            expect(content).toBe(original);
        }
        finally {
            await removeDir(cwd);
        }
    });
    it("passes when alias exists", async () => {
        const cwd = await createTempDir("trix-ui-tsconfig-");
        try {
            const tsconfigPath = path.join(cwd, "tsconfig.json");
            const original = `{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"]
    }
  }
}`;
            await writeFile(tsconfigPath, original);
            const projectInfo = {
                framework: "react",
                typescript: true,
                tailwind: true,
                packageManager: "npm",
                srcDir: false,
                appDir: false,
                pagesDir: false,
                hasComponents: false
            };
            await expect(setupTypeScriptPaths(cwd, projectInfo)).resolves.toBeUndefined();
            const content = await fs.readFile(tsconfigPath, "utf-8");
            expect(content).toBe(original);
        }
        finally {
            await removeDir(cwd);
        }
    });
    it("requires Vite root tsconfig alias when tsconfig.app.json is present", async () => {
        const cwd = await createTempDir("trix-ui-tsconfig-");
        try {
            const rootPath = path.join(cwd, "tsconfig.json");
            const appPath = path.join(cwd, "tsconfig.app.json");
            await writeFile(rootPath, `{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {}
  }
}`);
            await writeFile(appPath, `{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}`);
            const projectInfo = {
                framework: "vite",
                typescript: true,
                tailwind: true,
                packageManager: "npm",
                srcDir: true,
                appDir: false,
                pagesDir: false,
                hasComponents: false
            };
            await expect(setupTypeScriptPaths(cwd, projectInfo)).rejects.toThrow("ui.shadcn.com/docs/installation/vite");
            await expect(setupTypeScriptPaths(cwd, projectInfo)).rejects.toThrow("tsconfig.json");
        }
        finally {
            await removeDir(cwd);
        }
    });
});
//# sourceMappingURL=tsconfig.test.js.map