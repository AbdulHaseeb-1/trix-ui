export type PackageJson = {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
    type?: string;
};
/**
 * Read and parse the project's `package.json` from the given working directory.
 *
 * Throws with a friendlier error message when JSON parsing fails.
 */
export declare function readPackageJson(cwd: string): Promise<PackageJson>;
/**
 * Flatten `dependencies` and `devDependencies` into a single lookup table.
 *
 * This is used for lightweight feature detection (framework, Tailwind, etc.).
 */
export declare function collectDependencies(packageJson: PackageJson): Record<string, string>;
