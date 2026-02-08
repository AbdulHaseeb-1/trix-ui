import { createComponentMap, getComponentNames } from "./registry.js";
export function validateComponents(components, registry) {
    const valid = [];
    const invalid = [];
    const suggestions = [];
    const componentMap = createComponentMap(registry);
    const availableComponents = getComponentNames(registry);
    for (const component of components) {
        const trimmed = component.trim();
        if (!trimmed) {
            continue;
        }
        if (componentMap.has(trimmed)) {
            valid.push(trimmed);
            continue;
        }
        invalid.push(trimmed);
        const lower = trimmed.toLowerCase();
        const similar = availableComponents.filter((name) => {
            const candidate = name.toLowerCase();
            return candidate.includes(lower) || lower.includes(candidate);
        });
        suggestions.push(...similar);
    }
    return {
        valid,
        invalid,
        suggestions: [...new Set(suggestions)]
    };
}
//# sourceMappingURL=validation.js.map