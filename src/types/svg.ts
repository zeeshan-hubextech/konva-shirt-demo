export interface SvgPart {
    id: string;
    element: SVGPathElement | SVGElement;
    originalColor: string;
    currentColor: string;
    name?: string;
}

export interface SvgCustomizerState {
    svgContent: string | null;
    parts: SvgPart[];
    selectedPartId: string | null;
}
