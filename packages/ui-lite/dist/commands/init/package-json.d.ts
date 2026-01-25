export type PackageJson = {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
};
export declare function readPackageJson(cwd: string): Promise<PackageJson>;
export declare function collectDependencies(packageJson: PackageJson): Record<string, string>;
