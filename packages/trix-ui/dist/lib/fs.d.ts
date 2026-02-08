import { Stats } from "node:fs";
/**
 * Check if a file exists
 */
export declare function fileExists(filePath: string): Promise<boolean>;
/**
 * Check if a directory exists
 */
export declare function directoryExists(dirPath: string): Promise<boolean>;
/**
 * Ensure a directory exists, create if it doesn't
 */
export declare function ensureDir(dirPath: string): Promise<void>;
/**
 * Read a file as a string with proper encoding and BOM handling
 */
export declare function readFile(filePath: string): Promise<string>;
/**
 * Read and parse a JSON file with comprehensive error handling
 */
export declare function readJsonFile<T = unknown>(filePath: string): Promise<T>;
/**
 * Write content to a file
 */
export declare function writeFile(filePath: string, content: string): Promise<void>;
/**
 * Write content to a file only if it doesn't exist or force is true
 */
export declare function writeFileSafe(filePath: string, content: string, force?: boolean): Promise<boolean>;
/**
 * Write JSON to a file with pretty formatting
 */
export declare function writeJsonFile(filePath: string, data: unknown, force?: boolean): Promise<void>;
/**
 * Copy a file from source to destination
 */
export declare function copyFile(src: string, dest: string): Promise<void>;
/**
 * Copy a file only if destination doesn't exist or force is true
 */
export declare function copyFileSafe(src: string, dest: string, force?: boolean): Promise<boolean>;
/**
 * Delete a file
 */
export declare function deleteFile(filePath: string): Promise<void>;
/**
 * Delete a directory recursively
 */
export declare function deleteDirectory(dirPath: string): Promise<void>;
/**
 * List files in a directory
 */
export declare function listFiles(dirPath: string, options?: {
    recursive?: boolean;
    extension?: string;
}): Promise<string[]>;
/**
 * Get file stats
 */
export declare function getFileStats(filePath: string): Promise<Stats | null>;
/**
 * Check if path is a file
 */
export declare function isFile(filePath: string): Promise<boolean>;
/**
 * Check if path is a directory
 */
export declare function isDirectory(dirPath: string): Promise<boolean>;
/**
 * Read package.json with validation
 */
export type PackageJson = {
    name?: string;
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
    [key: string]: unknown;
};
export declare function readPackageJson(cwd: string): Promise<PackageJson>;
/**
 * Update package.json dependencies
 */
export declare function updatePackageJsonDependencies(cwd: string, dependencies: Record<string, string>, dev?: boolean): Promise<void>;
