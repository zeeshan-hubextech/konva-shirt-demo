import { useState, useRef, useEffect } from "react";
import { Stage, Layer, Image as KonvaImage, Group } from "react-konva";
import Konva from "konva";
import { PRODUCTS, Product, ProductPart } from "../config/products";
import "./ProductBuilder.css";

interface PartWithColor extends ProductPart {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  draggable: boolean;
}

// Default position and size for all product parts
const DEFAULT_PART_CONFIG = {
  x: 100,
  y: 50,
  width: 500,
  height: 500,
  draggable: false,
};

interface ProductPartImageProps {
  part: PartWithColor;
  onSelect: () => void;
  onDragEnd: (x: number, y: number) => void;
  color: string;
}

const ProductPartImage = ({
  part,
  onSelect,
  onDragEnd,
  color,
}: ProductPartImageProps) => {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const imageRef = useRef<any>(null);

  useEffect(() => {
    const img = new window.Image();
    img.src = part.src;
    img.onload = () => {
      setImage(img);
    };
  }, [part.src]);

  useEffect(() => {
    if (image && imageRef.current) {
      // Apply color filter
      imageRef.current.cache();
      imageRef.current.getLayer()?.batchDraw();
    }
  }, [image, color]);

  if (!image) return null;

  return (
    <KonvaImage
      ref={imageRef}
      image={image}
      x={part.x}
      y={part.y}
      width={part.width || image.width}
      height={part.height || image.height}
      draggable={part.draggable}
      onClick={onSelect}
      onTap={onSelect}
      onDragEnd={(e) => {
        onDragEnd(e.target.x(), e.target.y());
      }}
      filters={color !== "#ffffff" ? [Konva.Filters.RGB] : undefined}
      red={color !== "#ffffff" ? parseInt(color.slice(1, 3), 16) : 255}
      green={color !== "#ffffff" ? parseInt(color.slice(3, 5), 16) : 255}
      blue={color !== "#ffffff" ? parseInt(color.slice(5, 7), 16) : 255}
      listening={true}
      perfectDrawEnabled={false}
      imageSmoothingEnabled={true}
      globalCompositeOperation="source-over"
      hitStrokeWidth={0}
      onMouseEnter={(e) => {
        const container = e.target.getStage()?.container();
        if (container) container.style.cursor = "pointer";
      }}
      onMouseLeave={(e) => {
        const container = e.target.getStage()?.container();
        if (container) container.style.cursor = "default";
      }}
    />
  );
};

const ProductBuilder = () => {
  const [selectedProduct, setSelectedProduct] = useState<Product>(PRODUCTS[0]);
  const [selectedView, setSelectedView] = useState<string>("front");
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [currentColor, setCurrentColor] = useState("#ffffff");
  const [isDraggable, setIsDraggable] = useState(false);
  const [parts, setParts] = useState<PartWithColor[]>([]);
  const [colorMap, setColorMap] = useState<Record<string, string>>({});
  const stageRef = useRef<any>(null);

  const presetColors = [
    "#ffffff",
    "#000000",
    "#1e293b",
    "#3b82f6",
    "#ef4444",
    "#10b981",
    "#f59e0b",
    "#8b5cf6",
    "#ec4899",
    "#06b6d4",
    "#84cc16",
    "#f97316",
    "#d946ef",
    "#0ea5e9",
    "#22c55e",
    "#eab308",
  ];

  // Get current parts based on product type and selected view
  const getCurrentParts = () => {
    if (selectedProduct.hasMultipleViews && selectedProduct.views) {
      const view = selectedProduct.views.find((v) => v.id === selectedView);
      return view?.parts || [];
    }
    return selectedProduct.parts || [];
  };

  // Initialize parts when product or view changes
  useEffect(() => {
    const currentProductParts = getCurrentParts();
    const initialParts: PartWithColor[] = currentProductParts.map((part) => ({
      ...part,
      ...DEFAULT_PART_CONFIG,
      zIndex: 1,
      color: colorMap[part.id] || "#ffffff",
    }));
    setParts(initialParts);
    setSelectedPartId(null);
    setCurrentColor("#ffffff");
    setIsDraggable(false);
  }, [selectedProduct, selectedView]);

  const handleProductChange = (productId: string) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (product) {
      setSelectedProduct(product);
      setSelectedView(
        product.hasMultipleViews && product.views
          ? product.views[0].id
          : "front"
      );
      setColorMap({});
    }
  };

  const handlePartSelect = (partId: string) => {
    setSelectedPartId(partId);
    const part = parts.find((p) => p.id === partId);
    if (part) {
      setCurrentColor(part.color);
    }
  };

  const handleColorChange = (color: string) => {
    setCurrentColor(color);

    if (!selectedPartId) return;

    // Update current parts
    setParts((prevParts) =>
      prevParts.map((part) =>
        part.id === selectedPartId ? { ...part, color } : part
      )
    );

    // Update color map for the selected part
    setColorMap((prevMap) => ({
      ...prevMap,
      [selectedPartId]: color,
    }));

    // If the part has a syncWith property, sync the color to the corresponding part
    const currentPart = parts.find((p) => p.id === selectedPartId);
    if (currentPart?.syncWith) {
      setColorMap((prevMap) => ({
        ...prevMap,
        [currentPart.syncWith!]: color,
      }));
    }
  };

  const handleDragEnd = (partId: string, x: number, y: number) => {
    setParts((prevParts) =>
      prevParts.map((part) => (part.id === partId ? { ...part, x, y } : part))
    );
  };

  const toggleDraggable = () => {
    const newDraggable = !isDraggable;
    setIsDraggable(newDraggable);
    setParts((prevParts) =>
      prevParts.map((part) => ({ ...part, draggable: newDraggable }))
    );
  };

  const handleReset = () => {
    const currentProductParts = getCurrentParts();
    const initialParts: PartWithColor[] = currentProductParts.map((part) => ({
      ...part,
      ...DEFAULT_PART_CONFIG,
      zIndex: 1,
      color: "#ffffff",
    }));
    setParts(initialParts);
    setColorMap({});
    setSelectedPartId(null);
    setCurrentColor("#ffffff");
    setIsDraggable(false);
  };

  const handleExportImage = () => {
    if (!stageRef.current) return;

    const uri = stageRef.current.toDataURL({
      pixelRatio: 2,
    });
    const link = document.createElement("a");
    link.download = `custom-${selectedProduct.id}-design.png`;
    link.href = uri;
    link.click();
  };

  //   const sortedParts = [...parts].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <div className="product-builder">
      <div className="builder-container">
        <div className="canvas-section">
          {/* Product Selector */}
          <div className="product-selector">
            <h3>Select Product:</h3>
            <div className="product-buttons">
              {PRODUCTS.map((product) => (
                <button
                  key={product.id}
                  className={`product-button ${
                    selectedProduct.id === product.id ? "active" : ""
                  }`}
                  onClick={() => handleProductChange(product.id)}
                >
                  <span className="product-icon">{product.icon}</span>
                  <span className="product-name">{product.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* View Selector - Only show if product has multiple views */}
          {selectedProduct.hasMultipleViews && selectedProduct.views && (
            <div className="view-selector">
              <h3>Select View:</h3>
              <div className="view-buttons">
                {selectedProduct.views.map((view) => (
                  <button
                    key={view.id}
                    className={`view-button ${
                      selectedView === view.id ? "active" : ""
                    }`}
                    onClick={() => setSelectedView(view.id)}
                  >
                    {view.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="toolbar">
            <div className="toolbar-group">
              <button
                className={`toolbar-button ${isDraggable ? "active" : ""}`}
                onClick={toggleDraggable}
                title="Enable dragging to reposition parts"
              >
                {isDraggable ? "🔓 Unlock Parts" : "🔒 Lock Parts"}
              </button>
            </div>

            <div className="toolbar-group">
              <button onClick={handleReset} className="toolbar-button reset">
                Reset All
              </button>
              <button
                onClick={handleExportImage}
                className="toolbar-button export"
              >
                Export PNG
              </button>
            </div>
          </div>

          <div className="stage-container">
            <Stage
              width={600}
              height={600}
              ref={stageRef}
              pixelRatio={window.devicePixelRatio || 2}
            >
              <Layer imageSmoothingEnabled={true}>
                <Group>
                  {parts.map((part) => (
                    <ProductPartImage
                      key={part.id}
                      part={part}
                      onSelect={() => handlePartSelect(part.id)}
                      onDragEnd={(x, y) => handleDragEnd(part.id, x, y)}
                      color={part.color}
                    />
                  ))}
                </Group>
              </Layer>
            </Stage>
          </div>

          {isDraggable && (
            <div className="drag-hint">
              <p>
                💡 Drag mode enabled - Click and drag any part to reposition
              </p>
            </div>
          )}
        </div>

        <div className="controls-section">
          <div className="color-picker-panel">
            <h2>Customize {selectedProduct.name} Parts</h2>
            <p className="subtitle">Select a part and choose a color</p>

            <div className="parts-list">
              <h3>{selectedProduct.name} Parts:</h3>
              <div className="parts-scroll">
                {parts.map((part) => (
                  <button
                    key={part.id}
                    className={`part-button ${
                      selectedPartId === part.id ? "active" : ""
                    }`}
                    onClick={() => handlePartSelect(part.id)}
                  >
                    <span
                      className="part-color-preview"
                      style={{ backgroundColor: part.color }}
                    />
                    <span className="part-name">{part.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {selectedPartId && (
              <div className="color-section">
                <h3>
                  Color for: {parts.find((p) => p.id === selectedPartId)?.name}
                </h3>

                <div className="custom-color">
                  <label htmlFor="colorInput">Custom Color: </label>
                  <input
                    id="colorInput"
                    type="color"
                    value={currentColor}
                    onChange={(e) => handleColorChange(e.target.value)}
                  />
                  <span className="color-hex">{currentColor}</span>
                </div>

                <div className="preset-colors">
                  <h4>Preset Colors:</h4>
                  <div className="color-grid">
                    {presetColors.map((color) => (
                      <button
                        key={color}
                        className={`color-button ${
                          currentColor === color ? "selected" : ""
                        }`}
                        style={{ backgroundColor: color }}
                        onClick={() => handleColorChange(color)}
                        title={color}
                        aria-label={`Select color ${color}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {!selectedPartId && (
              <div className="no-selection">
                <p>
                  👆 Click on any {selectedProduct.name.toLowerCase()} part to
                  customize its color
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductBuilder;
