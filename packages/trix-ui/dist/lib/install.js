import fs from "node:fs/promises";
import path from "node:path";
import { copyFileSafe, fileExists, writeFile } from "./fs.js";
import { resolveTargetPath, resolveTemplatePath, toPosix } from "./paths.js";
import { resolveRegistrySource } from "./registry.js";
export async function installRegistryEntries(options) {
    const { cwd, config, entries, names, lockEntries, force, itemLabel } = options;
    const installed = [];
    const skipped = [];
    const npmDependencies = new Set();
    const { templatesPath } = resolveRegistrySource(config, cwd);
    const unique = [...new Set(names.map((name) => name.trim()))].filter(Boolean);
    const entryMap = new Map(entries.map((entry) => [entry.name, entry]));
    const missing = unique.filter((name) => !entryMap.has(name));
    if (missing.length) {
        throw new Error(`Unknown ${itemLabel}: ${missing.join(", ")}`);
    }
    for (const name of unique) {
        const entry = entryMap.get(name);
        if (!entry) {
            continue;
        }
        if (lockEntries[name] && !force) {
            skipped.push(name);
            continue;
        }
        const targetFiles = entry.files.map((file) => resolveTargetPath(cwd, file.target, config.paths));
        if (!force) {
            const alreadyExists = await Promise.all(targetFiles.map((target) => fileExists(target)));
            if (alreadyExists.some(Boolean)) {
                skipped.push(name);
                continue;
            }
        }
        for (const file of entry.files) {
            const source = resolveTemplatePath(file.source, templatesPath);
            const target = resolveTargetPath(cwd, file.target, config.paths);
            if (shouldRewriteAliases(config, file.source)) {
                const raw = await fs.readFile(source, "utf-8");
                const rewritten = rewriteAliasImports(raw, target, config, cwd);
                await writeFile(target, rewritten);
            }
            else {
                await copyFileSafe(source, target, Boolean(force));
            }
        }
        lockEntries[name] = {
            version: "1",
            files: normalizeLockFiles(cwd, targetFiles),
            dependencies: entry.dependencies?.local,
            installedAt: new Date().toISOString()
        };
        entry.dependencies?.npm?.forEach((dep) => npmDependencies.add(dep));
        installed.push(name);
    }
    return { installed, skipped, npmDependencies };
}
function normalizeLockFiles(cwd, files) {
    return files.map((filePath) => {
        const relativePath = path.relative(cwd, filePath);
        return toPosix(relativePath);
    });
}
function shouldRewriteAliases(config, sourcePath) {
    if (config.framework !== "react" && config.framework !== "unknown") {
        return false;
    }
    const ext = path.extname(sourcePath).toLowerCase();
    return ext === ".ts" || ext === ".tsx" || ext === ".js" || ext === ".jsx";
}
function rewriteAliasImports(content, targetPath, config, cwd) {
    if (!content.includes("@/")) {
        return content;
    }
    const aliasBase = resolveAliasBase(config, cwd);
    const targetDir = path.dirname(targetPath);
    const replaceSpecifier = (specifier) => {
        const aliasPath = specifier.replace(/^@\//, "");
        const absoluteTarget = path.resolve(aliasBase, aliasPath);
        let relativePath = path.relative(targetDir, absoluteTarget);
        relativePath = relativePath.replace(/\\\\/g, "/");
        if (!relativePath.startsWith(".")) {
            relativePath = `./${relativePath}`;
        }
        return relativePath;
    };
    const fromRegex = /(from\s+['"])(@\/[^'"]+)(['"])/g;
    const importRegex = /(import\s+['"])(@\/[^'"]+)(['"])/g;
    let next = content.replace(fromRegex, (_match, prefix, spec, suffix) => {
        return `${prefix}${replaceSpecifier(spec)}${suffix}`;
    });
    next = next.replace(importRegex, (_match, prefix, spec, suffix) => {
        return `${prefix}${replaceSpecifier(spec)}${suffix}`;
    });
    return next;
}
function resolveAliasBase(config, cwd) {
    const utilsPath = config.paths.utils;
    const baseDir = path.dirname(path.dirname(utilsPath));
    return path.resolve(cwd, baseDir);
}
//# sourceMappingURL=install.js.map