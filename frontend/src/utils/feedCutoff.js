const KEY = 'pantryFeedCutoff';
const VISIT_MS = 30 * 60 * 1000;

export const readCutoff = () => {
    try {
        const saved = JSON.parse(sessionStorage.getItem(KEY));
        if (saved && Date.now() - saved.storedAt < VISIT_MS) return saved.cutoff;
    } catch {
        // ignore a corrupt value
    }
    return null;
};

export const writeCutoff = (cutoff) => sessionStorage.setItem(KEY, JSON.stringify({ cutoff, storagedAt: Date.now() }));
export const clearCutoff = () => sessionStorage.removeItem(KEY);
