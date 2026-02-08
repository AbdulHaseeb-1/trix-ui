export function getComponentNames(registry) {
    return registry.components.map((component) => component.name);
}
export function createComponentMap(registry) {
    return new Map(registry.components.map((component) => [component.name, component]));
}
//# sourceMappingURL=registry.js.map