export function listEntries(options) {
    const { entries, emptyMessage } = options;
    if (entries.length === 0) {
        if (emptyMessage) {
            console.log(emptyMessage);
        }
        return;
    }
    for (const entry of entries) {
        console.log(`${entry.name} - ${entry.description}`);
    }
}
//# sourceMappingURL=list-entries.js.map