export type RegistryConfig = {
    type: "bundled";
} | {
    type: "local";
    path: string;
    templates?: string;
};
export type RegistryConfigInput = RegistryConfig | string;
export interface TrixUIConfig {
    $schema?: string;
    typescript: boolean;
    tailwind: boolean;
    framework: "next" | "react" | "vite" | "unknown";
    barrel: boolean;
    paths: {
        components: string;
        sections: string;
        wrappers: string;
        composites: string;
        utils: string;
        styles: string;
    };
    registry?: RegistryConfigInput;
}
export declare const DEFAULT_CONFIG: TrixUIConfig;
/**
 * Get the config file path
 */
export declare function getConfigPath(cwd: string): string;
/**
 * Check if config file exists
 */
export declare function configExists(cwd: string): Promise<boolean>;
/**
 * Load config from file
 */
export declare function loadConfig(cwd: string): Promise<TrixUIConfig>;
/**
 * Write config to file
 */
export declare function writeConfig(cwd: string, config: TrixUIConfig, force?: boolean): Promise<void>;
/**
 * Update specific config fields
 */
export declare function updateConfig(cwd: string, updates: Partial<TrixUIConfig>): Promise<void>;
