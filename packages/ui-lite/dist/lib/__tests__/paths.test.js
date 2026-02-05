import path from "node:path";
import { describe, expect, it } from "vitest";
import { fromPosix, resolveTargetPath, resolveTemplatePath, toPosix } from "../paths.js";
describe("paths", () => {
    it("normalizes toPosix and fromPosix", () => {
        const joined = path.join("components", "ui", "button.tsx");
        const posix = toPosix(joined);
        expect(posix).toBe("components/ui/button.tsx");
        expect(fromPosix(posix)).toBe(joined);
    });
    it("resolves target tokens inside project root", () => {
        const cwd = path.resolve("project-root");
        const resolved = resolveTargetPath(cwd, "{{components}}/button.tsx", {
            components: "components/ui",
            sections: "components/sections",
            wrappers: "components/wrappers",
            composites: "components/composites",
            utils: "lib/utils.ts",
            styles: "styles/globals.css"
        });
        expect(resolved).toBe(path.resolve(cwd, "components", "ui", "button.tsx"));
    });
    it("rejects target paths that escape the project root", () => {
        const cwd = path.resolve("project-root");
        expect(() => resolveTargetPath(cwd, "../secrets.txt", {
            components: "components/ui",
            sections: "components/sections",
            wrappers: "components/wrappers",
            composites: "components/composites",
            utils: "lib/utils.ts",
            styles: "styles/globals.css"
        })).toThrow(/outside of the root directory/i);
    });
    it("rejects template paths that escape the template root", () => {
        const templateRoot = path.resolve("templates-root");
        expect(() => resolveTemplatePath("../hack.tsx", templateRoot)).toThrow(/outside of the root directory/i);
    });
});
//# sourceMappingURL=paths.test.js.map