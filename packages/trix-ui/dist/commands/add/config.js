import path from "node:path";
export function inferScriptExtension(config) {
    if (config.typescript) {
        return "ts";
    }
    const ext = path.extname(config.paths.utils).toLowerCase();
    if (ext === ".ts" || ext === ".tsx") {
        return "ts";
    }
    return "js";
}
//# sourceMappingURL=config.js.map