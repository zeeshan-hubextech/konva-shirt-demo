import { TextLayer } from "./text";

export interface SavedDesign {
    id: string;
    name: string;
    productId: string;
    productName: string;
    selectedView: string;
    colorMap: Record<string, string>;
    textLayers: Record<string, TextLayer[]>;
    parts: Array<{
        id: string;
        x: number;
        y: number;
        width: number;
        height: number;
        color: string;
    }>;
    thumbnail: string; // base64 image
    createdAt: string;
    updatedAt: string;
}
