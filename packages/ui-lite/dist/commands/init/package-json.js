import path from "node:path";
import { readFile } from "../../lib/fs.js";
/**
 * Read and parse the project's `package.json` from the given working directory.
 *
 * Throws with a friendlier error message when JSON parsing fails.
 */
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
/**
 * Flatten `dependencies` and `devDependencies` into a single lookup table.
 *
 * This is used for lightweight feature detection (framework, Tailwind, etc.).
 */
export function collectDependencies(packageJson) {
    return {
        ...packageJson.dependencies,
        ...packageJson.devDependencies
    };
}
//# sourceMappingURL=package-json.js.map