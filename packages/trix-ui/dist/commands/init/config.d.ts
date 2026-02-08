import type { InitConfig, InitOptions, ProjectInfo } from "./types.js";
/**
 * Build the `trix-ui` init config for the detected project.
 *
 * The returned paths intentionally follow common conventions (`src/` projects,
 * Next.js App/Pages router layouts, TS vs JS utils entry) so the rest of init
 * can write files without guessing.
 */
export declare function createConfig(projectInfo: ProjectInfo, options: InitOptions): InitConfig;
