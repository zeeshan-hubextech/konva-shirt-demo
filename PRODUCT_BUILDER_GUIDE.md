# Product Builder Configuration Guide

## How to Add New Products

The Product Builder is designed to be completely dynamic. Adding new products is simple and doesn't require changing the component code.

### Step 1: Add Product Images

1. Create a new folder in `public/` with your product name (e.g., `public/hat-by-parts/`)
2. Add all part images as PNG files with transparent backgrounds
3. Name them descriptively (e.g., `hat-body.png`, `hat-brim.png`, etc.)

### Step 2: Configure Product in `src/config/products.ts`

Add your product to the `PRODUCTS` array:

```typescript
{
  id: "hat",                    // Unique identifier
  name: "Hat",                  // Display name
  icon: "🎩",                   // Emoji icon for selector
  folder: "hat-by-parts",       // Folder name in public/
  parts: [
    {
      id: "hat-body",           // Unique part ID
      name: "Body",             // Display name for part
      src: "/hat-by-parts/hat-body.png",  // Path to image
      x: 150,                   // X position on canvas
      y: 100,                   // Y position on canvas
      width: 400,               // Width in pixels
      height: 400,              // Height in pixels
      zIndex: 1,                // Layer order (higher = on top)
    },
    // Add more parts...
  ],
}
```

### Configuration Tips

#### Standard Configuration (Recommended)

For most products, use these standard values:

- **Position**: `x: 150, y: 100` (centers in 600x600 canvas)
- **Size**: `width: 400, height: 400` (uniform size for all parts)
- **zIndex**: Use logical ordering:
  - Base/Body: `1`
  - Secondary parts: `2-3`
  - Details/Accents: `4-5`
  - Top layer (buttons, laces): `6+`

This configuration works perfectly for both shirts and shoes without adjustments!

#### When to Customize

Only adjust `x`, `y`, `width`, or `height` if:

- Parts don't align properly
- Product needs different positioning
- Specific parts need different sizes

### Example Products

#### Shirt (7 parts)

```typescript
{
  id: "shirt",
  name: "Shirt",
  icon: "👕",
  folder: "shirt-by-parts",
  parts: [
    { id: "body", name: "Body", src: "/shirt-by-parts/body.png", x: 150, y: 100, width: 400, height: 400, zIndex: 1 },
    { id: "collar", name: "Collar", src: "/shirt-by-parts/collar.png", x: 150, y: 100, width: 400, height: 400, zIndex: 5 },
    // ... more parts
  ]
}
```

#### Shoe (4 parts)

```typescript
{
  id: "shoe",
  name: "Shoe",
  icon: "👟",
  folder: "shoe-by-parts",
  parts: [
    { id: "shoe-body", name: "Body", src: "/shoe-by-parts/shoe-body.png", x: 150, y: 100, width: 400, height: 400, zIndex: 1 },
    { id: "shoe-swoosh", name: "Swoosh", src: "/shoe-by-parts/shoe-swoosh.png", x: 150, y: 100, width: 400, height: 400, zIndex: 3 },
    // ... more parts
  ]
}
```

### Best Practices

1. **Part Naming**: Use descriptive IDs with product prefix (e.g., `shoe-body`, `hat-brim`)
2. **zIndex Management**: Keep similar parts at similar z-levels
3. **Image Format**: Use PNG with transparency for best results
4. **Image Size**: All images should be the same dimensions (e.g., 800x800px)
5. **Consistent Sizing**: Use the same width/height (400x400) for uniform scaling

### Adding More Products

To add pants, jacket, bag, or any other product:

1. Create folder: `public/pants-by-parts/`
2. Add images: `pants-leg-left.png`, `pants-leg-right.png`, `pants-waist.png`, etc.
3. Add to `products.ts`:

```typescript
{
  id: "pants",
  name: "Pants",
  icon: "👖",
  folder: "pants-by-parts",
  parts: [
    { id: "pants-waist", name: "Waist", src: "/pants-by-parts/pants-waist.png", x: 150, y: 100, width: 400, height: 400, zIndex: 1 },
    { id: "pants-leg-left", name: "Left Leg", src: "/pants-by-parts/pants-leg-left.png", x: 150, y: 100, width: 400, height: 400, zIndex: 2 },
    { id: "pants-leg-right", name: "Right Leg", src: "/pants-by-parts/pants-leg-right.png", x: 150, y: 100, width: 400, height: 400, zIndex: 2 },
    { id: "pants-pockets", name: "Pockets", src: "/pants-by-parts/pants-pockets.png", x: 150, y: 100, width: 400, height: 400, zIndex: 3 },
  ]
}
```

That's it! The Product Builder will automatically:

- Show the new product in the selector
- Load all parts
- Enable color customization
- Handle positioning and layering
- Support drag & drop repositioning
- Export functionality

No component code changes needed! 🎉
