import path from "node:path";
import { readFile } from "../../lib/fs.js";
export async function readPackageJson(cwd) {
    const packageJsonPath = path.join(cwd, "package.json");
    const raw = await readFile(packageJsonPath);
    try {
        return JSON.parse(raw);
    }
    catch (error) {
        throw new Error(`Failed to parse package.json: ${error.message}`);
    }
}
export function collectDependencies(packageJson) {
    return {
        ...packageJson.dependencies,
        ...packageJson.devDependencies
    };
}
//# sourceMappingURL=package-json.js.map