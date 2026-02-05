import path from "node:path";
import { describe, expect, it } from "vitest";
import { createTempDir, removeDir, writeJson } from "../../__tests__/helpers/fs.js";
import { DEFAULT_CONFIG, loadConfig, updateConfig, writeConfig } from "../config.js";
describe("config", () => {
    it("merges defaults when loading config", async () => {
        const cwd = await createTempDir("trix-ui-config-");
        try {
            await writeJson(path.join(cwd, "trix-ui.json"), {
                paths: {
                    components: "components/ui"
                }
            });
            const config = await loadConfig(cwd);
            expect(config.paths.components).toBe("components/ui");
            expect(config.paths.sections).toBe(DEFAULT_CONFIG.paths.sections);
            expect(config.framework).toBe(DEFAULT_CONFIG.framework);
        }
        finally {
            await removeDir(cwd);
        }
    });
    it("writes schema when creating config", async () => {
        const cwd = await createTempDir("trix-ui-config-");
        try {
            await writeConfig(cwd, DEFAULT_CONFIG, true);
            const config = await loadConfig(cwd);
            expect(config.$schema).toBeDefined();
        }
        finally {
            await removeDir(cwd);
        }
    });
    it("updates config paths via updateConfig", async () => {
        const cwd = await createTempDir("trix-ui-config-");
        try {
            await writeConfig(cwd, DEFAULT_CONFIG, true);
            await updateConfig(cwd, {
                paths: { components: "src/components/ui" }
            });
            const config = await loadConfig(cwd);
            expect(config.paths.components).toBe("src/components/ui");
        }
        finally {
            await removeDir(cwd);
        }
    });
});
//# sourceMappingURL=config.test.js.map