import { createComponentMap } from "./registry.js";
function collectLocalDependencies(entry) {
    return entry.dependencies?.local ?? [];
}
function collectNpmDependencies(entry) {
    return entry.dependencies?.npm ?? [];
}
export function analyzeDependencies(components, registry, lockfile) {
    const componentMap = createComponentMap(registry);
    const allComponents = new Set(components);
    const dependencies = new Set();
    const npmDependencies = new Set();
    const missingDependencies = new Set();
    const visited = new Set();
    const resolveDependencies = (componentName) => {
        if (visited.has(componentName)) {
            return;
        }
        visited.add(componentName);
        const entry = componentMap.get(componentName);
        if (!entry) {
            missingDependencies.add(componentName);
            allComponents.delete(componentName);
            dependencies.delete(componentName);
            return;
        }
        for (const dep of collectLocalDependencies(entry)) {
            if (!allComponents.has(dep)) {
                allComponents.add(dep);
                dependencies.add(dep);
            }
            resolveDependencies(dep);
        }
        for (const dep of collectNpmDependencies(entry)) {
            npmDependencies.add(dep);
        }
    };
    for (const component of components) {
        resolveDependencies(component);
    }
    const conflicts = [];
    for (const component of allComponents) {
        if (lockfile.components[component]) {
            conflicts.push(component);
        }
    }
    const totalToInstall = Math.max(0, allComponents.size - conflicts.length);
    return {
        components: Array.from(allComponents),
        dependencies,
        npmDependencies,
        conflicts,
        totalToInstall,
        missingDependencies: Array.from(missingDependencies).sort()
    };
}
//# sourceMappingURL=analysis.js.map