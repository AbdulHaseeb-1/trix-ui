import path from "node:path";
import { describe, expect, it } from "vitest";
import { createTempDir, pathExists, removeDir, writeJson } from "../../__tests__/helpers/fs.js";
import { createEmptyLockfile, loadLockfile, saveLockfile, validateLockfile } from "../lockfile.js";
describe("lockfile", () => {
    it("creates an empty lockfile when none exists", async () => {
        const cwd = await createTempDir("trix-ui-lock-");
        try {
            const lockfile = await loadLockfile(cwd);
            expect(lockfile.version).toBe(1);
            expect(lockfile.components).toEqual({});
        }
        finally {
            await removeDir(cwd);
        }
    });
    it("loads legacy lockfile when present", async () => {
        const cwd = await createTempDir("trix-ui-lock-");
        try {
            await writeJson(path.join(cwd, "trix-ui.lock.json"), {
                version: 1,
                components: { button: { files: [], version: "1", installedAt: "" } },
                sections: {},
                wrappers: {},
                composites: {}
            });
            const lockfile = await loadLockfile(cwd);
            expect(lockfile.components.button).toBeDefined();
        }
        finally {
            await removeDir(cwd);
        }
    });
    it("saves lockfile to .ui/lock.json", async () => {
        const cwd = await createTempDir("trix-ui-lock-");
        try {
            await saveLockfile(cwd, createEmptyLockfile());
            const lockfilePath = path.join(cwd, ".ui", "lock.json");
            expect(await pathExists(lockfilePath)).toBe(true);
        }
        finally {
            await removeDir(cwd);
        }
    });
    it("validates missing files across entry types", async () => {
        const cwd = await createTempDir("trix-ui-lock-");
        try {
            await writeJson(path.join(cwd, ".ui", "lock.json"), {
                version: 1,
                components: {
                    button: {
                        version: "1",
                        files: ["components/ui/button.tsx"],
                        installedAt: ""
                    }
                },
                sections: {
                    hero: {
                        version: "1",
                        files: ["components/sections/hero.tsx"],
                        installedAt: ""
                    }
                },
                wrappers: {},
                composites: {}
            });
            const result = await validateLockfile(cwd, {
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
            });
            expect(result.valid).toBe(true);
            expect(result.warnings.length).toBeGreaterThan(0);
        }
        finally {
            await removeDir(cwd);
        }
    });
});
//# sourceMappingURL=lockfile.test.js.map