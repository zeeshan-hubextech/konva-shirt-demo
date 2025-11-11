import { SavedDesign } from "../types/savedDesign";

const STORAGE_KEY = "konva-saved-designs";

export const saveDesign = (design: SavedDesign): void => {
    try {
        const designs = getAllDesigns();
        const existingIndex = designs.findIndex((d) => d.id === design.id);

        if (existingIndex >= 0) {
            // Update existing design
            designs[existingIndex] = { ...design, updatedAt: new Date().toISOString() };
        } else {
            // Add new design
            designs.push(design);
        }

        localStorage.setItem(STORAGE_KEY, JSON.stringify(designs));
    } catch (error) {
        console.error("Error saving design:", error);
        throw new Error("Failed to save design");
    }
};

export const getAllDesigns = (): SavedDesign[] => {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error("Error loading designs:", error);
        return [];
    }
};

export const getDesignById = (id: string): SavedDesign | null => {
    const designs = getAllDesigns();
    return designs.find((d) => d.id === id) || null;
};

export const deleteDesign = (id: string): void => {
    try {
        const designs = getAllDesigns();
        const filtered = designs.filter((d) => d.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    } catch (error) {
        console.error("Error deleting design:", error);
        throw new Error("Failed to delete design");
    }
};
