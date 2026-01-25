import fs from "node:fs/promises";
export async function directoryExists(dir) {
    try {
        const stat = await fs.stat(dir);
        return stat.isDirectory();
    }
    catch {
        return false;
    }
}
//# sourceMappingURL=filesystem.js.map