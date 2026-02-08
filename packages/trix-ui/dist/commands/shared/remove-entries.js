import path from "node:path";
import { deleteFile } from "../../lib/fs.js";
import { fromPosix, resolveTargetPath } from "../../lib/paths.js";
import { normalizeNames } from "./name-utils.js";
export async function removeEntries(options) {
    const { cwd, config, registryEntries, lockEntries, names, force } = options;
    const registryMap = new Map(registryEntries.map((entry) => [entry.name, entry]));
    const uniqueNames = normalizeNames(names);
    const removed = [];
    const skipped = [];
    for (const name of uniqueNames) {
        const locked = lockEntries[name];
        let files = [];
        if (locked) {
            files = locked.files.map((file) => path.resolve(cwd, fromPosix(file)));
        }
        else if (force) {
            const entry = registryMap.get(name);
            if (!entry) {
                skipped.push(name);
                continue;
            }
            files = entry.files.map((file) => resolveTargetPath(cwd, file.target, config.paths));
        }
        else {
            skipped.push(name);
            continue;
        }
        for (const file of files) {
            await deleteFile(file);
        }
        if (lockEntries[name]) {
            delete lockEntries[name];
        }
        removed.push(name);
    }
    return {
        removed,
        skipped
    };
}
//# sourceMappingURL=remove-entries.js.map