import type { ProjectInfo } from "./types.js";
/**
 * Validate that Vite can resolve `@/*` imports at runtime.
 *
 * TypeScript `paths` only affects the typechecker/editor. Vite still needs a
 * resolver alias (or `vite-tsconfig-paths`) to handle `@/...` during dev/build.
 *
 * Throws a descriptive error when the Vite config is missing or does not define
 * an `@` alias.
 */
export declare function validateViteAliasSupport(cwd: string, projectInfo: ProjectInfo): Promise<void>;
/**
 * Ensure Vite projects can resolve `@/*` imports during local development/build.
 *
 * This is a best-effort edit of an existing Vite config:
 * - Enables `vite-tsconfig-paths` when installed
 * - Adds a `resolve.alias` entry for `@` -> project root (or `src/`)
 *
 * If we can't confidently patch the file, we log a warning and move on.
 */
export declare function ensureViteAliasSupport(cwd: string, projectInfo: ProjectInfo, options?: {
    shouldLog?: boolean;
}): Promise<void>;
