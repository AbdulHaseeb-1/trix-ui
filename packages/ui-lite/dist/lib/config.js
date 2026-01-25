import path from "node:path";
import { fileExists, readJsonFile, writeJsonFile } from "./fs.js";
export const DEFAULT_CONFIG = {
    typescript: true,
    tailwind: true,
    framework: "react",
    barrel: false,
    registry: {
        type: "bundled"
    },
    paths: {
        components: "components/ui",
        sections: "components/sections",
        wrappers: "components/wrappers",
        composites: "components/composites",
        utils: "lib/utils.ts",
        styles: "globals.css",
    },
};
const CONFIG_FILENAME = "trix-ui.json";
/**
 * Get the config file path
 */
export function getConfigPath(cwd) {
    return path.join(cwd, CONFIG_FILENAME);
}
/**
 * Check if config file exists
 */
export async function configExists(cwd) {
    return fileExists(getConfigPath(cwd));
}
/**
 * Load config from file
 */
export async function loadConfig(cwd) {
    const configPath = getConfigPath(cwd);
    if (!(await fileExists(configPath))) {
        throw new Error(`Config file not found: ${CONFIG_FILENAME}\n` +
            `Run 'trix-ui init' to initialize your project.`);
    }
    try {
        const config = await readJsonFile(configPath);
        // Validate required fields
        if (!config.paths) {
            throw new Error("Invalid config: missing 'paths' field");
        }
        if (!config.paths.components) {
            throw new Error("Invalid config: missing 'paths.components' field");
        }
        // Merge with defaults to ensure all fields exist
        return {
            ...DEFAULT_CONFIG,
            ...config,
            paths: {
                ...DEFAULT_CONFIG.paths,
                ...config.paths,
            },
        };
    }
    catch (error) {
        throw new Error(`Failed to load config: ${error.message}\n` +
            `Please check your ${CONFIG_FILENAME} file for syntax errors.`);
    }
}
/**
 * Write config to file
 */
export async function writeConfig(cwd, config, force = false) {
    const configPath = getConfigPath(cwd);
    // Add schema for IDE support
    const configWithSchema = {
        $schema: "https://trix-ui.com/schema.json",
        ...config,
    };
    try {
        await writeJsonFile(configPath, configWithSchema, force);
    }
    catch (error) {
        throw new Error(`Failed to write config: ${error.message}`);
    }
}
/**
 * Update specific config fields
 */
export async function updateConfig(cwd, updates) {
    const config = await loadConfig(cwd);
    const updatedConfig = {
        ...config,
        ...updates,
        paths: {
            ...config.paths,
            ...(updates.paths || {}),
        },
    };
    await writeConfig(cwd, updatedConfig, true);
}
//# sourceMappingURL=config.js.map