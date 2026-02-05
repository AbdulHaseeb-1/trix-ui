import type { InitConfig, InitOptions, ProjectInfo } from "./types.js";
/**
 * Best-effort wiring for global styles.
 *
 * Depending on the framework, we try to insert an `import "<globals>"` into the
 * most likely entry point (Next.js layout/_app, or a React entry file). Failures
 * are logged as warnings and do not block init.
 */
export declare function ensureGlobalStyleImport(cwd: string, projectInfo: ProjectInfo, config: InitConfig, options: InitOptions): Promise<void>;
