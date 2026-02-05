import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
export async function createTempDir(prefix) {
    return fs.mkdtemp(path.join(os.tmpdir(), prefix));
}
export async function removeDir(dirPath) {
    await fs.rm(dirPath, { recursive: true, force: true });
}
export async function writeFile(filePath, content) {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, content, "utf-8");
}
export async function writeJson(filePath, data) {
    await writeFile(filePath, JSON.stringify(data, null, 2) + "\n");
}
export async function pathExists(filePath) {
    try {
        await fs.access(filePath);
        return true;
    }
    catch {
        return false;
    }
}
//# sourceMappingURL=fs.js.map