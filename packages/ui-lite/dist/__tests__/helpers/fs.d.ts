export declare function createTempDir(prefix: string): Promise<string>;
export declare function removeDir(dirPath: string): Promise<void>;
export declare function writeFile(filePath: string, content: string): Promise<void>;
export declare function writeJson(filePath: string, data: unknown): Promise<void>;
export declare function pathExists(filePath: string): Promise<boolean>;
