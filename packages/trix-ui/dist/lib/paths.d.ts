export declare function toPosix(filePath: string): string;
export declare function fromPosix(posixPath: string): string;
export declare function getBundledRegistryPath(): string;
export declare function getBundledTemplatesPath(): string;
export declare function resolveTemplatePath(relativePath: string, templateRoot: string): string;
export declare function getTemplatePath(relativePath: string): string;
export declare function resolveTargetPath(cwd: string, target: string, paths: {
    components: string;
    sections: string;
    wrappers: string;
    composites: string;
    utils: string;
    styles: string;
}): string;
