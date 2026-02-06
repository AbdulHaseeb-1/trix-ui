/**
 * Check whether a path exists and is a directory.
 *
 * This is used by the init CLI to fail fast on obvious path issues without
 * surfacing low-level `fs.stat` errors to users.
 */
export declare function directoryExists(dir: string): Promise<boolean>;
