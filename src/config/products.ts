export interface ProductPart {
    id: string;
    name: string;
    src: string;
    syncWith?: string; // ID of the corresponding part in other view to sync colors
}

export interface ProductView {
    id: string;
    name: string;
    parts: ProductPart[];
}

export interface Product {
    id: string;
    name: string;
    icon: string;
    folder: string;
    hasMultipleViews: boolean;
    views?: ProductView[];
    parts?: ProductPart[]; // For products without multiple views
}

export const PRODUCTS: Product[] = [
    {
        id: "shirt",
        name: "Shirt",
        icon: "👕",
        folder: "shirt-by-parts",
        hasMultipleViews: true,
        views: [
            {
                id: "front",
                name: "Front",
                parts: [
                    { id: "front-body", name: "Body", src: "/shirt-by-parts/shirt-front/body.png", syncWith: "back-body" },
                    { id: "front-collar", name: "Collar", src: "/shirt-by-parts/shirt-front/collar.png", syncWith: "back-collar" },
                    { id: "front-left-sleeve", name: "Left Sleeve", src: "/shirt-by-parts/shirt-front/left-sleeve.png", syncWith: "back-left-sleeve" },
                    { id: "front-right-sleeve", name: "Right Sleeve", src: "/shirt-by-parts/shirt-front/right-sleeve.png", syncWith: "back-right-sleeve" },
                    { id: "front-left-cuff", name: "Left Cuff", src: "/shirt-by-parts/shirt-front/left-cuff.png", syncWith: "back-left-cuff" },
                    { id: "front-right-cuff", name: "Right Cuff", src: "/shirt-by-parts/shirt-front/right-cuff.png", syncWith: "back-right-cuff" },
                    { id: "front-buttons", name: "Buttons", src: "/shirt-by-parts/shirt-front/buttons.png" },
                ],
            },
            {
                id: "back",
                name: "Back",
                parts: [
                    { id: "back-body", name: "Body", src: "/shirt-by-parts/shirt-back/body.png", syncWith: "front-body" },
                    { id: "back-collar", name: "Collar", src: "/shirt-by-parts/shirt-back/collar.png", syncWith: "front-collar" },
                    { id: "back-left-sleeve", name: "Left Sleeve", src: "/shirt-by-parts/shirt-back/left-sleeve.png", syncWith: "front-left-sleeve" },
                    { id: "back-right-sleeve", name: "Right Sleeve", src: "/shirt-by-parts/shirt-back/right-sleeve.png", syncWith: "front-right-sleeve" },
                    { id: "back-left-cuff", name: "Left Cuff", src: "/shirt-by-parts/shirt-back/left-cuff.png", syncWith: "front-left-cuff" },
                    { id: "back-right-cuff", name: "Right Cuff", src: "/shirt-by-parts/shirt-back/right-cuff.png", syncWith: "front-right-cuff" },
                ],
            },
        ],
    },
    {
        id: "shoe",
        name: "Shoe",
        icon: "👟",
        folder: "shoe-by-parts",
        hasMultipleViews: false,
        parts: [
            { id: "shoe-body", name: "Body", src: "/shoe-by-parts/shoe-body.png" },
            { id: "shoe-swoosh", name: "Swoosh", src: "/shoe-by-parts/shoe-swoosh.png" },
            { id: "shoe-laces", name: "Laces", src: "/shoe-by-parts/shoe-laces.png" },
            { id: "shoe-plate", name: "Plate", src: "/shoe-by-parts/shoe-plate.png" },
        ],
    },
];
