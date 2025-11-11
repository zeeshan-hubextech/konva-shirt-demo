import { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Stage,
  Layer,
  Image as KonvaImage,
  Group,
  Text,
  Transformer,
} from "react-konva";
import Konva from "konva";
import { PRODUCTS, Product, ProductPart } from "../config/products";
import { TextLayer } from "../types/text";
import { SavedDesign } from "../types/savedDesign";
import { saveDesign, getDesignById } from "../utils/storage";
import TextAddModal from "./TextAddModal";
import SaveDesignModal from "./SaveDesignModal";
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
  x: 50,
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
      hitFunc={(context, shape) => {
        // Custom hit detection using alpha channel
        const canvas = shape.getCanvas();
        const ctx = canvas.getContext();
        if (ctx && image) {
          // Draw the image to check alpha channel
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, shape.width(), shape.height());
          ctx.closePath();
          ctx.restore();
          // Let Konva handle the hit detection but only for non-transparent pixels
          context.fillShape(shape);
        }
      }}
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
  const navigate = useNavigate();
  const { designId } = useParams<{ designId?: string }>();

  const [selectedProduct, setSelectedProduct] = useState<Product>(PRODUCTS[0]);
  const [selectedView, setSelectedView] = useState<string>("front");
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [currentColor, setCurrentColor] = useState("#ffffff");
  const [isDraggable, setIsDraggable] = useState(false);
  const [parts, setParts] = useState<PartWithColor[]>([]);
  const [colorMap, setColorMap] = useState<Record<string, string>>({});
  const [textLayers, setTextLayers] = useState<Record<string, TextLayer[]>>({});
  const [selectedTextId, setSelectedTextId] = useState<string | null>(null);
  const [isTextModalOpen, setIsTextModalOpen] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [maskImage, setMaskImage] = useState<HTMLCanvasElement | null>(null);
  const [currentDesignId, setCurrentDesignId] = useState<string | null>(null);
  const [currentDesignName, setCurrentDesignName] = useState<string>("");
  const stageRef = useRef<any>(null);
  const textRefs = useRef<Record<string, any>>({});
  const transformerRef = useRef<any>(null);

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

  // Load existing design if designId is provided
  useEffect(() => {
    if (designId) {
      const design = getDesignById(designId);
      if (design) {
        const product = PRODUCTS.find((p) => p.id === design.productId);
        if (product) {
          // Set all state at once to ensure proper initialization
          setColorMap(design.colorMap);
          setTextLayers(design.textLayers);
          setCurrentDesignId(design.id);
          setCurrentDesignName(design.name);
          setSelectedProduct(product);
          setSelectedView(design.selectedView);
        }
      }
    } else {
      // Reset to defaults for new design
      setColorMap({});
      setTextLayers({});
      setCurrentDesignId(null);
      setCurrentDesignName("");
    }
  }, [designId]);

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
  }, [selectedProduct, selectedView, colorMap]);

  // Create mask image from product parts for text clipping
  useEffect(() => {
    if (parts.length === 0) return;

    const canvas = document.createElement("canvas");
    canvas.width = 600;
    canvas.height = 600;
    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Load and draw all part images to create the mask
    let loadedCount = 0;
    const totalParts = parts.length;

    parts.forEach((part) => {
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.src = part.src;
      img.onload = () => {
        ctx.drawImage(img, part.x, part.y, part.width, part.height);
        loadedCount++;

        if (loadedCount === totalParts) {
          setMaskImage(canvas);
        }
      };
    });
  }, [parts]);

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
    setTextLayers({});
    setSelectedTextId(null);
    setSelectedPartId(null);
    setCurrentColor("#ffffff");
    setIsDraggable(false);
  };

  // Get current view's text layers
  const getCurrentTextLayers = (): TextLayer[] => {
    return textLayers[selectedView] || [];
  };

  // Text layer functions
  const handleAddText = (text: string) => {
    const newTextLayer: TextLayer = {
      id: `text-${Date.now()}`,
      text,
      x: 250,
      y: 200,
      fontSize: 148,
      fontFamily: "Arial",
      fill: "#000000",
      rotation: 0,
      align: "center",
      fontStyle: "normal",
      textDecoration: "",
      letterSpacing: 0,
      lineHeight: 1,
      strokeWidth: 0,
      stroke: "#000000",
      scaleX: 1,
      scaleY: 1,
    };

    const currentLayers = getCurrentTextLayers();
    setTextLayers({
      ...textLayers,
      [selectedView]: [...currentLayers, newTextLayer],
    });
    setSelectedTextId(newTextLayer.id);
    setSelectedPartId(null);
  };

  const handleTextSelect = (id: string) => {
    setSelectedTextId(id);
    setSelectedPartId(null);
  };

  const handleTextChange = (id: string, attrs: Partial<TextLayer>) => {
    const currentLayers = getCurrentTextLayers();
    setTextLayers({
      ...textLayers,
      [selectedView]: currentLayers.map((layer) =>
        layer.id === id ? { ...layer, ...attrs } : layer
      ),
    });
  };

  const handleRemoveText = (id: string) => {
    const currentLayers = getCurrentTextLayers();
    setTextLayers({
      ...textLayers,
      [selectedView]: currentLayers.filter((t) => t.id !== id),
    });
    if (selectedTextId === id) {
      setSelectedTextId(null);
    }
  };

  const handleStageClick = (e: any) => {
    const clickedOnEmpty = e.target === e.target.getStage();
    if (clickedOnEmpty) {
      setSelectedTextId(null);
      setSelectedPartId(null);
    }
  };

  // Update transformer when text selection changes
  useEffect(() => {
    if (
      selectedTextId &&
      transformerRef.current &&
      textRefs.current[selectedTextId]
    ) {
      transformerRef.current.nodes([textRefs.current[selectedTextId]]);
      transformerRef.current.getLayer()?.batchDraw();
    }
  }, [selectedTextId]);

  // Clear selection when switching views
  useEffect(() => {
    setSelectedTextId(null);
    setSelectedPartId(null);
  }, [selectedView]);

  const handleSaveDesign = (name: string) => {
    if (!stageRef.current) return;

    // Hide transformer before generating thumbnail
    const wasSelected = selectedTextId;
    setSelectedTextId(null);

    setTimeout(() => {
      const thumbnail = stageRef.current.toDataURL({
        pixelRatio: 1,
      });

      const design: SavedDesign = {
        id: currentDesignId || `design-${Date.now()}`,
        name,
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        selectedView,
        colorMap,
        textLayers,
        parts: parts.map((p) => ({
          id: p.id,
          x: p.x,
          y: p.y,
          width: p.width,
          height: p.height,
          color: p.color,
        })),
        thumbnail,
        createdAt: currentDesignId
          ? getDesignById(currentDesignId)?.createdAt ||
            new Date().toISOString()
          : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      saveDesign(design);
      setCurrentDesignId(design.id);
      setCurrentDesignName(name);
      alert("Design saved successfully!");

      // Restore selection
      if (wasSelected) {
        setSelectedTextId(wasSelected);
      }
    }, 100);
  };

  const handleExportImage = () => {
    if (!stageRef.current) return;

    // Hide transformer before export
    const wasSelected = selectedTextId;
    setSelectedTextId(null);

    // Wait for transformer to be removed from DOM
    setTimeout(() => {
      const uri = stageRef.current.toDataURL({
        pixelRatio: 2,
      });
      const link = document.createElement("a");
      link.download = `custom-${selectedProduct.id}-design.png`;
      link.href = uri;
      link.click();

      // Restore selection after export
      if (wasSelected) {
        setSelectedTextId(wasSelected);
      }
    }, 100);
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
                className="toolbar-button add-text"
                onClick={() => setIsTextModalOpen(true)}
                title="Add text to product"
              >
                📝 ADD TEXT
              </button>
              <button
                className={`toolbar-button ${isDraggable ? "active" : ""}`}
                onClick={toggleDraggable}
                title="Enable dragging to reposition parts"
              >
                {isDraggable ? "🔓 Unlock Parts" : "🔒 Lock Parts"}
              </button>
            </div>

            <div className="toolbar-group">
              <button
                onClick={() => navigate("/saved-designs")}
                className="toolbar-button saved-designs"
                title="View saved designs"
              >
                📁 My Designs
              </button>
              <button
                onClick={() => setIsSaveModalOpen(true)}
                className="toolbar-button save"
                title="Save current design"
              >
                💾 Save Design
              </button>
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
              onClick={handleStageClick}
              onTap={handleStageClick}
            >
              {/* Product Parts Layer */}
              <Layer imageSmoothingEnabled={true}>
                <Group>
                  {parts.map((part) => (
                    <ProductPartImage
                      key={part.id}
                      part={part}
                      onSelect={() => {
                        setSelectedTextId(null);
                        handlePartSelect(part.id);
                      }}
                      onDragEnd={(x, y) => handleDragEnd(part.id, x, y)}
                      color={part.color}
                    />
                  ))}
                </Group>
              </Layer>

              {/* Text Layer with alpha-based masking */}
              <Layer imageSmoothingEnabled={true}>
                {getCurrentTextLayers().map((textLayer) => {
                  const fontStyle = textLayer.fontStyle.includes("bold")
                    ? "bold "
                    : "";
                  const fontStyleItalic = textLayer.fontStyle.includes("italic")
                    ? "italic "
                    : "";

                  return (
                    <Group key={textLayer.id}>
                      {/* Text element */}
                      <Text
                        ref={(node) => {
                          if (node) {
                            textRefs.current[textLayer.id] = node;
                          }
                        }}
                        {...textLayer}
                        draggable
                        fontStyle={
                          `${fontStyle}${fontStyleItalic}`.trim() || "normal"
                        }
                        textDecoration={textLayer.textDecoration}
                        onClick={() => handleTextSelect(textLayer.id)}
                        onTap={() => handleTextSelect(textLayer.id)}
                        onDragEnd={(e) => {
                          handleTextChange(textLayer.id, {
                            x: e.target.x(),
                            y: e.target.y(),
                          });
                        }}
                        onTransformEnd={() => {
                          const node = textRefs.current[textLayer.id];
                          if (node) {
                            handleTextChange(textLayer.id, {
                              x: node.x(),
                              y: node.y(),
                              scaleX: node.scaleX(),
                              scaleY: node.scaleY(),
                              rotation: node.rotation(),
                            });
                          }
                        }}
                        globalCompositeOperation="source-over"
                      />
                      {/* Mask using product parts */}
                      {maskImage && (
                        <KonvaImage
                          image={maskImage}
                          x={0}
                          y={0}
                          width={600}
                          height={600}
                          globalCompositeOperation="destination-in"
                          listening={false}
                        />
                      )}
                    </Group>
                  );
                })}

                {/* Transformer for selected text */}
                {selectedTextId && (
                  <Transformer
                    ref={transformerRef}
                    rotateEnabled={true}
                    borderStroke="#06b6d4"
                    borderStrokeWidth={2}
                    anchorFill="#06b6d4"
                    anchorStroke="#ffffff"
                    anchorSize={10}
                    anchorCornerRadius={5}
                  />
                )}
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

            {/* Text Layers List */}
            {getCurrentTextLayers().length > 0 && (
              <div className="text-layers-section">
                <h3>Text Layers ({getCurrentTextLayers().length})</h3>
                <div className="text-layers-list">
                  {getCurrentTextLayers().map((textLayer) => (
                    <div
                      key={textLayer.id}
                      className={`text-layer-item ${
                        selectedTextId === textLayer.id ? "active" : ""
                      }`}
                      onClick={() => handleTextSelect(textLayer.id)}
                    >
                      <div className="text-layer-preview">
                        <span className="text-icon">T</span>
                        <span className="text-content" title={textLayer.text}>
                          {textLayer.text.length > 20
                            ? textLayer.text.substring(0, 20) + "..."
                            : textLayer.text}
                        </span>
                      </div>
                      <button
                        className="text-layer-remove"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveText(textLayer.id);
                        }}
                        title="Remove layer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Text Add Modal */}
      <TextAddModal
        isOpen={isTextModalOpen}
        onClose={() => setIsTextModalOpen(false)}
        onAdd={handleAddText}
      />

      {/* Save Design Modal */}
      <SaveDesignModal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        onSave={handleSaveDesign}
        existingName={currentDesignName}
      />
    </div>
  );
};

export default ProductBuilder;
