import path from "node:path";
import { createRequire } from "node:module";
import { directoryExists, fileExists, readFile } from "../../lib/fs.js";
/**
 * Narrow an unknown value to a plain object record.
 */
function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
/**
 * Normalize a `baseUrl`-style path segment for POSIX comparisons.
 */
function normalizePathSegment(value) {
    const normalized = path.posix
        .normalize(value.replace(/\\/g, "/").trim())
        .replace(/\/+$/, "");
    return normalized.length > 0 ? normalized : ".";
}
/**
 * Check whether the character at `index` is escaped (odd number of backslashes).
 */
function isEscaped(input, index) {
    let slashCount = 0;
    for (let i = index - 1; i >= 0 && input[i] === "\\"; i -= 1) {
        slashCount += 1;
    }
    return slashCount % 2 === 1;
}
/**
 * Find the next non-whitespace, non-comment character after `startIndex`.
 *
 * Used to detect trailing commas in JSONC.
 */
function findNextMeaningfulChar(input, startIndex) {
    let index = startIndex;
    while (index < input.length) {
        const char = input[index];
        const next = input[index + 1];
        if (char === " " || char === "\t" || char === "\n" || char === "\r") {
            index += 1;
            continue;
        }
        if (char === "/" && next === "/") {
            index += 2;
            while (index < input.length &&
                input[index] !== "\n" &&
                input[index] !== "\r") {
                index += 1;
            }
            continue;
        }
        if (char === "/" && next === "*") {
            index += 2;
            while (index < input.length) {
                if (input[index] === "*" && input[index + 1] === "/") {
                    index += 2;
                    break;
                }
                index += 1;
            }
            continue;
        }
        return char;
    }
    return "";
}
/**
 * Convert JSONC (comments + trailing commas) into strict JSON.
 *
 * This keeps parsing local and dependency-free while still accepting typical
 * `tsconfig.json` formatting.
 */
function sanitizeJsonc(input) {
    let output = "";
    let index = 0;
    let inString = false;
    let inLineComment = false;
    let inBlockComment = false;
    while (index < input.length) {
        const char = input[index];
        const next = input[index + 1];
        if (inLineComment) {
            if (char === "\n" || char === "\r") {
                inLineComment = false;
                output += char;
            }
            index += 1;
            continue;
        }
        if (inBlockComment) {
            if (char === "*" && next === "/") {
                inBlockComment = false;
                index += 2;
                continue;
            }
            index += 1;
            continue;
        }
        if (inString) {
            output += char;
            if (char === "\"" && !isEscaped(input, index)) {
                inString = false;
            }
            index += 1;
            continue;
        }
        if (char === "\"") {
            inString = true;
            output += char;
            index += 1;
            continue;
        }
        if (char === "/" && next === "/") {
            inLineComment = true;
            index += 2;
            continue;
        }
        if (char === "/" && next === "*") {
            inBlockComment = true;
            index += 2;
            continue;
        }
        if (char === ",") {
            const nextMeaningful = findNextMeaningfulChar(input, index + 1);
            if (nextMeaningful === "}" || nextMeaningful === "]") {
                index += 1;
                continue;
            }
        }
        output += char;
        index += 1;
    }
    return output;
}
/**
 * Parse JSONC and surface filename context on errors.
 */
function parseJsonc(content, filePath) {
    try {
        const sanitized = sanitizeJsonc(content);
        const parsed = JSON.parse(sanitized);
        if (!isRecord(parsed)) {
            throw new Error("Root value must be an object");
        }
        return parsed;
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        throw new Error(`Invalid JSON in ${path.basename(filePath)}: ${message}`);
    }
}
const PATH_ALIAS_KEY = "@/*";
/**
 * Check whether an `extends` specifier looks like a path (vs a package name).
 */
function isPathLikeSpecifier(value) {
    return (value.startsWith(".") ||
        value.startsWith("/") ||
        value.startsWith("\\") ||
        /^[A-Za-z]:[\\/]/.test(value));
}
/**
 * Read and parse a tsconfig/jsconfig file (JSONC supported).
 */
async function readTsConfig(filePath) {
    const content = await readFile(filePath);
    return parseJsonc(content, filePath);
}
/**
 * Extract and validate `compilerOptions` as an object.
 */
function getCompilerOptions(tsconfig, filePath, label) {
    if (tsconfig.compilerOptions === undefined) {
        return {};
    }
    if (!isRecord(tsconfig.compilerOptions)) {
        throw new Error(`Invalid ${label}: compilerOptions must be an object in ${path.basename(filePath)}`);
    }
    return tsconfig.compilerOptions;
}
/**
 * Compute the expected `paths["@/*"]` target for a given `baseUrl`.
 *
 * The value depends on whether the project uses a `src/` directory and how the
 * config's `baseUrl` is set.
 */
function computeAliasTarget(baseUrl, projectInfo) {
    const normalizedBaseUrl = normalizePathSegment(baseUrl);
    const aliasRoot = projectInfo.srcDir ? "src" : ".";
    if (normalizedBaseUrl === ".") {
        return aliasRoot === "." ? "./*" : `${aliasRoot}/*`;
    }
    const targetRoot = aliasRoot === "." ? "." : aliasRoot;
    const relative = path.posix.relative(normalizedBaseUrl, targetRoot);
    if (relative === "" || relative === ".") {
        return "*";
    }
    return `${relative}/*`;
}
/**
 * Heuristic: pick the config that looks like an "app" tsconfig in reference setups.
 */
function isLikelyAppConfig(tsconfig) {
    if (Array.isArray(tsconfig.include)) {
        const hasSrc = tsconfig.include.some((value) => typeof value === "string" && value.includes("src"));
        if (hasSrc) {
            return true;
        }
    }
    if (Array.isArray(tsconfig.files)) {
        const hasSrc = tsconfig.files.some((value) => typeof value === "string" && value.includes("src"));
        if (hasSrc) {
            return true;
        }
    }
    return Boolean(tsconfig.compilerOptions &&
        typeof tsconfig.compilerOptions.jsx === "string");
}
/**
 * Resolve `references[].path` entries to concrete `tsconfig.json` file paths.
 */
async function resolveReferencePaths(cwd, references) {
    const resolved = [];
    for (const reference of references) {
        if (!reference.path) {
            continue;
        }
        const referencePath = path.resolve(cwd, reference.path);
        if (await fileExists(referencePath)) {
            resolved.push(referencePath);
            continue;
        }
        if (await directoryExists(referencePath)) {
            const configPath = path.join(referencePath, "tsconfig.json");
            if (await fileExists(configPath)) {
                resolved.push(configPath);
            }
            continue;
        }
        if (!referencePath.endsWith(".json")) {
            const jsonPath = `${referencePath}.json`;
            if (await fileExists(jsonPath)) {
                resolved.push(jsonPath);
            }
        }
    }
    return resolved;
}
/**
 * Determine which tsconfig files should be validated for path aliases.
 *
 * Supports both single-config projects and TS project references.
 */
async function resolveTsConfigTargets(cwd) {
    const rootPath = path.join(cwd, "tsconfig.json");
    if (!(await fileExists(rootPath))) {
        return [];
    }
    const rootConfig = await readTsConfig(rootPath);
    const references = Array.isArray(rootConfig.references)
        ? rootConfig.references
        : [];
    if (references.length === 0) {
        return [rootPath];
    }
    const referencePaths = await resolveReferencePaths(cwd, references);
    if (referencePaths.length === 0) {
        return [];
    }
    const appConfigPaths = [];
    for (const referencePath of referencePaths) {
        const referenceConfig = await readTsConfig(referencePath);
        if (isLikelyAppConfig(referenceConfig)) {
            appConfigPaths.push(referencePath);
        }
    }
    return appConfigPaths.length > 0 ? appConfigPaths : referencePaths;
}
/**
 * Resolve the tsconfig files that matter for Vite alias validation.
 *
 * Vite's default TypeScript templates split config between `tsconfig.json` and
 * `tsconfig.app.json`. We validate both when present so `@/*` is consistently
 * understood by the editor/typechecker and by Vite tooling that reads the root
 * config.
 */
async function resolveViteTsConfigTargets(cwd) {
    const rootPath = path.join(cwd, "tsconfig.json");
    if (!(await fileExists(rootPath))) {
        return [];
    }
    const targets = [rootPath];
    const appPath = path.join(cwd, "tsconfig.app.json");
    if (await fileExists(appPath)) {
        targets.push(appPath);
    }
    return targets;
}
/**
 * Provide relevant docs links for alias configuration based on the framework.
 */
function getFrameworkAliasDocs(framework) {
    switch (framework) {
        case "next":
            return [
                {
                    label: "Next.js docs",
                    url: "https://nextjs.org/docs/app/building-your-application/configuring/absolute-imports-and-module-aliases"
                }
            ];
        case "vite":
            return [
                {
                    label: "shadcn/ui (Vite)",
                    url: "https://ui.shadcn.com/docs/installation/vite"
                },
                {
                    label: "Vite docs",
                    url: "https://vitejs.dev/config/shared-options.html#resolve-alias"
                }
            ];
        case "react":
        case "unknown":
        default:
            return [
                {
                    label: "TypeScript docs",
                    url: "https://www.typescriptlang.org/tsconfig#paths"
                }
            ];
    }
}
/**
 * Format a minimal JSON snippet used in error messages.
 */
function formatAliasSnippet(baseUrl, aliasTarget) {
    return `{\n  \"compilerOptions\": {\n    \"baseUrl\": \"${baseUrl}\",\n    \"paths\": {\n      \"${PATH_ALIAS_KEY}\": [\"${aliasTarget}\"]\n    }\n  }\n}`;
}
/**
 * Create an error explaining how to add the required `@/*` path alias.
 */
function buildMissingPathAliasError(label, filePath, projectInfo, baseUrl) {
    const normalizedBaseUrl = baseUrl.trim().length > 0 ? baseUrl.trim() : ".";
    const aliasTarget = computeAliasTarget(normalizedBaseUrl, projectInfo);
    const docs = getFrameworkAliasDocs(projectInfo.framework);
    const docsLines = docs.map((link) => `${link.label}: ${link.url}`);
    const message = [
        `Missing required path alias \"${PATH_ALIAS_KEY}\" in ${path.basename(filePath)}.`,
        "",
        `This project generates imports like \"@/...\". Configure a module alias in your ${label} (adjust if you use a different baseUrl):`,
        formatAliasSnippet(normalizedBaseUrl, aliasTarget),
        "",
        ...docsLines
    ].join("\n");
    return new Error(message);
}
/**
 * Error for missing `jsconfig.json` when validating a JS project.
 */
function buildMissingConfigFileError(filePath, projectInfo) {
    const aliasTarget = computeAliasTarget(".", projectInfo);
    const docs = getFrameworkAliasDocs(projectInfo.framework);
    const docsLines = docs.map((link) => `${link.label}: ${link.url}`);
    const message = [
        `${path.basename(filePath)} not found.`,
        "",
        `Create ${path.basename(filePath)} with a \"${PATH_ALIAS_KEY}\" path alias:`,
        formatAliasSnippet(".", aliasTarget),
        "",
        ...docsLines
    ].join("\n");
    return new Error(message);
}
/**
 * Error for missing `compilerOptions.baseUrl`, which is required for `paths`.
 */
function buildMissingBaseUrlError(label, filePath, projectInfo) {
    const aliasTarget = computeAliasTarget(".", projectInfo);
    const docs = getFrameworkAliasDocs(projectInfo.framework);
    const docsLines = docs.map((link) => `${link.label}: ${link.url}`);
    const message = [
        `Missing compilerOptions.baseUrl in ${path.basename(filePath)}.`,
        "",
        `A baseUrl is required for TypeScript \"paths\" mapping. Add compilerOptions.baseUrl and the \"${PATH_ALIAS_KEY}\" alias to your ${label}:`,
        formatAliasSnippet(".", aliasTarget),
        "",
        ...docsLines
    ].join("\n");
    return new Error(message);
}
/**
 * Error for missing `compilerOptions.paths`.
 */
function buildMissingPathsObjectError(label, filePath, projectInfo, baseUrl) {
    const normalizedBaseUrl = baseUrl.trim().length > 0 ? baseUrl.trim() : ".";
    const aliasTarget = computeAliasTarget(normalizedBaseUrl, projectInfo);
    const docs = getFrameworkAliasDocs(projectInfo.framework);
    const docsLines = docs.map((link) => `${link.label}: ${link.url}`);
    const message = [
        `Missing compilerOptions.paths in ${path.basename(filePath)}.`,
        "",
        `Add a \"paths\" mapping with the \"${PATH_ALIAS_KEY}\" alias to your ${label}:`,
        formatAliasSnippet(normalizedBaseUrl, aliasTarget),
        "",
        ...docsLines
    ].join("\n");
    return new Error(message);
}
/**
 * Resolve a tsconfig `extends` value to an absolute config file path.
 *
 * Supports relative/absolute paths as well as Node-resolvable specifiers.
 */
async function resolveExtendedConfigPath(extendsValue, fromFilePath, label) {
    const trimmed = extendsValue.trim();
    if (trimmed.length === 0) {
        throw new Error(`Invalid ${label}: extends must be a non-empty string in ${path.basename(fromFilePath)}`);
    }
    const baseDir = path.dirname(fromFilePath);
    if (isPathLikeSpecifier(trimmed)) {
        const resolved = path.resolve(baseDir, trimmed);
        if (await fileExists(resolved)) {
            return resolved;
        }
        if (await directoryExists(resolved)) {
            const configPath = path.join(resolved, "tsconfig.json");
            if (await fileExists(configPath)) {
                return configPath;
            }
        }
        if (!resolved.endsWith(".json")) {
            const jsonPath = `${resolved}.json`;
            if (await fileExists(jsonPath)) {
                return jsonPath;
            }
        }
        throw new Error(`Unable to resolve extends path \"${extendsValue}\" from ${path.basename(fromFilePath)}`);
    }
    const resolver = createRequire(fromFilePath);
    const candidates = [
        trimmed,
        trimmed.endsWith(".json") ? null : `${trimmed}.json`,
        trimmed.endsWith("/tsconfig.json") ? null : `${trimmed}/tsconfig.json`
    ].filter((value) => Boolean(value));
    for (const candidate of candidates) {
        try {
            const resolved = resolver.resolve(candidate);
            if (await fileExists(resolved)) {
                return resolved;
            }
        }
        catch {
            // Try next candidate.
        }
    }
    throw new Error(`Unable to resolve extends specifier \"${extendsValue}\" from ${path.basename(fromFilePath)}`);
}
/**
 * Merge compiler options from an `extends` chain, combining `paths` objects.
 */
function mergeCompilerOptions(base, current, filePath, label) {
    const merged = { ...base, ...current };
    const basePaths = base.paths;
    const currentPaths = current.paths;
    if (basePaths === undefined && currentPaths === undefined) {
        return merged;
    }
    if (basePaths !== undefined && !isRecord(basePaths)) {
        throw new Error(`Invalid ${label}: compilerOptions.paths must be an object in ${path.basename(filePath)}`);
    }
    if (currentPaths !== undefined && !isRecord(currentPaths)) {
        throw new Error(`Invalid ${label}: compilerOptions.paths must be an object in ${path.basename(filePath)}`);
    }
    merged.paths = {
        ...(isRecord(basePaths) ? basePaths : {}),
        ...(isRecord(currentPaths) ? currentPaths : {})
    };
    return merged;
}
/**
 * Resolve `compilerOptions` for a config file, following `extends` recursively.
 */
async function resolveCompilerOptions(filePath, label, visited) {
    const normalizedPath = path.resolve(filePath);
    if (visited.has(normalizedPath)) {
        throw new Error(`Circular tsconfig \"extends\" detected while reading ${path.basename(filePath)}`);
    }
    visited.add(normalizedPath);
    const tsconfig = await readTsConfig(filePath);
    let baseOptions = {};
    if (typeof tsconfig.extends === "string") {
        const extendedPath = await resolveExtendedConfigPath(tsconfig.extends, filePath, label);
        baseOptions = await resolveCompilerOptions(extendedPath, label, visited);
    }
    const currentOptions = getCompilerOptions(tsconfig, filePath, label);
    return mergeCompilerOptions(baseOptions, currentOptions, filePath, label);
}
/**
 * Validate that a config file defines `baseUrl`, `paths`, and the `@/*` mapping.
 */
async function validatePathAliasConfig(filePath, projectInfo, label) {
    const compilerOptions = await resolveCompilerOptions(filePath, label, new Set());
    const baseUrlValue = typeof compilerOptions.baseUrl === "string"
        ? compilerOptions.baseUrl.trim()
        : "";
    if (baseUrlValue.length === 0) {
        throw buildMissingBaseUrlError(label, filePath, projectInfo);
    }
    if (compilerOptions.paths === undefined) {
        throw buildMissingPathsObjectError(label, filePath, projectInfo, baseUrlValue);
    }
    if (!isRecord(compilerOptions.paths)) {
        throw new Error(`Invalid ${label}: compilerOptions.paths must be an object in ${path.basename(filePath)}`);
    }
    const pathsRecord = compilerOptions.paths;
    const existingAlias = pathsRecord[PATH_ALIAS_KEY];
    if (existingAlias === undefined) {
        throw buildMissingPathAliasError(label, filePath, projectInfo, baseUrlValue);
    }
    if (!Array.isArray(existingAlias) ||
        existingAlias.length === 0 ||
        existingAlias.some((value) => typeof value !== "string")) {
        throw new Error(`Invalid ${label}: compilerOptions.paths[\"${PATH_ALIAS_KEY}\"] must be a non-empty array of strings in ${path.basename(filePath)}`);
    }
}
/**
 * Validate TypeScript path aliases across the project's relevant tsconfig files.
 *
 * For Vite projects, we validate `tsconfig.json` plus `tsconfig.app.json` (when present),
 * matching the common Vite/shadcn split-config setup.
 *
 * For other projects using TS references, we validate each referenced app config.
 */
export async function setupTypeScriptPaths(cwd, projectInfo) {
    if (!projectInfo.typescript) {
        return;
    }
    const targets = projectInfo.framework === "vite"
        ? await resolveViteTsConfigTargets(cwd)
        : await resolveTsConfigTargets(cwd);
    if (targets.length === 0) {
        throw new Error("No tsconfig files found to validate TypeScript path aliases.");
    }
    const uniqueTargets = Array.from(new Set(targets));
    for (const target of uniqueTargets) {
        await validatePathAliasConfig(target, projectInfo, "tsconfig");
    }
}
/**
 * Validate `jsconfig.json` path aliases for non-TypeScript projects.
 */
export async function setupJavaScriptPaths(cwd, projectInfo) {
    if (projectInfo.typescript) {
        return;
    }
    const jsconfigPath = path.join(cwd, "jsconfig.json");
    if (!(await fileExists(jsconfigPath))) {
        throw buildMissingConfigFileError(jsconfigPath, projectInfo);
    }
    await validatePathAliasConfig(jsconfigPath, projectInfo, "jsconfig");
}
//# sourceMappingURL=tsconfig.js.map