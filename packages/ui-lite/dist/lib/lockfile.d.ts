import { TrixUIConfig } from "./config.js";
export interface LockfileComponent {
    version: string;
    files: string[];
    dependencies?: string[];
    installedAt: string;
}
export interface Lockfile {
    version: number;
    components: Record<string, LockfileComponent>;
    sections: Record<string, LockfileComponent>;
    wrappers: Record<string, LockfileComponent>;
    composites: Record<string, LockfileComponent>;
    updatedAt?: string;
}
/**
 * Get the lockfile path
 */
export declare function resolveLockfilePath(cwd: string): string;
/**
 * Check if lockfile exists
 */
export declare function lockfileExists(cwd: string): Promise<boolean>;
/**
 * Create an empty lockfile
 */
export declare function createEmptyLockfile(): Lockfile;
/**
 * Load lockfile from disk
 */
export declare function loadLockfile(cwd: string): Promise<Lockfile>;
/**
 * Save lockfile to disk
 */
export declare function saveLockfile(cwd: string, lockfile: Lockfile): Promise<void>;
/**
 * Add component to lockfile
 */
export declare function addComponentToLockfile(cwd: string, type: "components" | "sections" | "wrappers" | "composites", name: string, component: Omit<LockfileComponent, "installedAt">): Promise<void>;
/**
 * Remove component from lockfile
 */
export declare function removeComponentFromLockfile(cwd: string, type: "components" | "sections" | "wrappers" | "composites", name: string): Promise<void>;
/**
 * Check if component is installed
 */
export declare function isComponentInstalled(cwd: string, type: "components" | "sections" | "wrappers" | "composites", name: string): Promise<boolean>;
/**
 * Get installed component info
 */
export declare function getInstalledComponent(cwd: string, type: "components" | "sections" | "wrappers" | "composites", name: string): Promise<LockfileComponent | null>;
/**
 * List all installed components
 */
export declare function listInstalledComponents(cwd: string, type?: "components" | "sections" | "wrappers" | "composites"): Promise<Record<string, LockfileComponent>>;
/**
 * Validate lockfile integrity
 */
export declare function validateLockfile(cwd: string, _config: TrixUIConfig): Promise<{
    valid: boolean;
    errors: string[];
    warnings: string[];
}>;
