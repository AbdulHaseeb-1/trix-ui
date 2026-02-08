import path from "node:path"

import { fileExists, readJsonFile, writeJsonFile } from "./fs.js"

// ============================================================================
// CONFIG UTILITIES
// ============================================================================

export type RegistryConfig =
  | {
      type: "bundled"
    }
  | {
      type: "local"
      path: string
      templates?: string
    }

export type RegistryConfigInput = RegistryConfig | string

export interface TrixUIConfig {
  $schema?: string
  typescript: boolean
  tailwind: boolean
  framework: "next" | "react" | "vite" | "unknown"
  barrel: boolean
  paths: {
    components: string
    sections: string
    wrappers: string
    composites: string
    utils: string
    styles: string
  }
  registry?: RegistryConfigInput
}

export const DEFAULT_CONFIG: TrixUIConfig = {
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
}

const CONFIG_FILENAME = "trix-ui.json"

/**
 * Get the config file path
 */
export function getConfigPath(cwd: string): string {
  return path.join(cwd, CONFIG_FILENAME)
}

/**
 * Check if config file exists
 */
export async function configExists(cwd: string): Promise<boolean> {
  return fileExists(getConfigPath(cwd))
}

/**
 * Load config from file
 */
export async function loadConfig(cwd: string): Promise<TrixUIConfig> {
  const configPath = getConfigPath(cwd)

  if (!(await fileExists(configPath))) {
    throw new Error(
      `Config file not found: ${CONFIG_FILENAME}\n` +
        `Run 'trix-ui init' to initialize your project.`
    )
  }

  try {
    const config = await readJsonFile<TrixUIConfig>(configPath)

    // Validate required fields
    if (!config.paths) {
      throw new Error("Invalid config: missing 'paths' field")
    }

    if (!config.paths.components) {
      throw new Error("Invalid config: missing 'paths.components' field")
    }

    // Merge with defaults to ensure all fields exist
    return {
      ...DEFAULT_CONFIG,
      ...config,
      paths: {
        ...DEFAULT_CONFIG.paths,
        ...config.paths,
      },
    }
  } catch (error) {
    throw new Error(
      `Failed to load config: ${(error as Error).message}\n` +
        `Please check your ${CONFIG_FILENAME} file for syntax errors.`
    )
  }
}

/**
 * Write config to file
 */
export async function writeConfig(
  cwd: string,
  config: TrixUIConfig,
  force: boolean = false
): Promise<void> {
  const configPath = getConfigPath(cwd)

  // Add schema for IDE support
  const configWithSchema = {
    $schema: "https://trix-ui.com/schema.json",
    ...config,
  }

  try {
    await writeJsonFile(configPath, configWithSchema, force)
  } catch (error) {
    throw new Error(`Failed to write config: ${(error as Error).message}`)
  }
}

/**
 * Update specific config fields
 */
export async function updateConfig(
  cwd: string,
  updates: Partial<TrixUIConfig>
): Promise<void> {
  const config = await loadConfig(cwd)
  const updatedConfig = {
    ...config,
    ...updates,
    paths: {
      ...config.paths,
      ...(updates.paths || {}),
    },
  }

  await writeConfig(cwd, updatedConfig, true)
}
