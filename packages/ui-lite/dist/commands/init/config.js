import path from "node:path";
import { DEFAULT_CONFIG } from "../../lib/config.js";
export function createConfig(projectInfo, options) {
    const baseDir = projectInfo.srcDir ? "src" : ".";
    const ext = projectInfo.typescript ? "ts" : "js";
    const stylesPath = projectInfo.framework === "next"
        ? "globals.css"
        : projectInfo.srcDir
            ? path.join("src", "globals.css")
            : "globals.css";
    return {
        ...DEFAULT_CONFIG,
        barrel: Boolean(options.barrel),
        typescript: projectInfo.typescript,
        framework: projectInfo.framework,
        paths: {
            components: path.join(baseDir, "components/ui"),
            sections: path.join(baseDir, "components/sections"),
            wrappers: path.join(baseDir, "components/wrappers"),
            composites: path.join(baseDir, "components/composites"),
            utils: path.join(baseDir, "lib", `utils.${ext}`),
            styles: stylesPath
        }
    };
}
//# sourceMappingURL=config.js.map