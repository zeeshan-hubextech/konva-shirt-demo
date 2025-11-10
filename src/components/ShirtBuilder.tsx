import { useState, useRef, useEffect } from "react";
import { Stage, Layer, Image as KonvaImage, Group } from "react-konva";
import Konva from "konva";
import "./ShirtBuilder.css";

interface ShirtPart {
  id: string;
  name: string;
  src: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  zIndex: number;
  color: string;
  draggable: boolean;
}

interface ShirtPartImageProps {
  part: ShirtPart;
  isSelected: boolean;
  onSelect: () => void;
  onDragEnd: (x: number, y: number) => void;
  color: string;
}

const ShirtPartImage = ({
  part,
  isSelected,
  onSelect,
  onDragEnd,
  color,
}: ShirtPartImageProps) => {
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
      shadowBlur={isSelected ? 10 : 0}
      shadowColor={isSelected ? "#3b82f6" : "transparent"}
      filters={color !== "#ffffff" ? [Konva.Filters.RGB] : undefined}
      red={color !== "#ffffff" ? parseInt(color.slice(1, 3), 16) : 255}
      green={color !== "#ffffff" ? parseInt(color.slice(3, 5), 16) : 255}
      blue={color !== "#ffffff" ? parseInt(color.slice(5, 7), 16) : 255}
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

const ShirtBuilder = () => {
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [currentColor, setCurrentColor] = useState("#ffffff");
  const [isDraggable, setIsDraggable] = useState(false);
  const stageRef = useRef<any>(null);

  const [parts, setParts] = useState<ShirtPart[]>([
    {
      id: "body",
      name: "Body",
      src: "/shirt-by-parts/body.png",
      x: 150,
      y: 100,
      width: 400,
      height: 400,
      zIndex: 1,
      color: "#ffffff",
      draggable: false,
    },
    {
      id: "collar",
      name: "Collar",
      src: "/shirt-by-parts/collar.png",
      x: 150,
      y: 100,
      width: 400,
      height: 400,
      zIndex: 1,
      color: "#ffffff",
      draggable: false,
    },
    {
      id: "left-sleeve",
      name: "Left Sleeve",
      src: "/shirt-by-parts/left-sleeve.png",
      x: 150,
      y: 100,
      width: 400,
      height: 400,
      zIndex: 1,
      color: "#ffffff",
      draggable: false,
    },
    {
      id: "right-sleeve",
      name: "Right Sleeve",
      src: "/shirt-by-parts/right-sleeve.png",
      x: 150,
      y: 100,
      width: 400,
      height: 400,
      zIndex: 1,
      color: "#ffffff",
      draggable: false,
    },
    {
      id: "left-cuff",
      name: "Left Cuff",
      src: "/shirt-by-parts/left-cuff.png",
      x: 150,
      y: 100,
      width: 400,
      height: 400,
      zIndex: 1,
      color: "#ffffff",
      draggable: false,
    },
    {
      id: "right-cuff",
      name: "Right Cuff",
      src: "/shirt-by-parts/right-cuff.png",
      x: 150,
      y: 100,
      width: 400,
      height: 400,
      zIndex: 1,
      color: "#ffffff",
      draggable: false,
    },
    {
      id: "buttons",
      name: "Buttons",
      src: "/shirt-by-parts/buttons.png",
      x: 150,
      y: 100,
      width: 400,
      height: 400,
      zIndex: 1,
      color: "#ffffff",
      draggable: false,
    },
  ]);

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

    setParts((prevParts) =>
      prevParts.map((part) =>
        part.id === selectedPartId ? { ...part, color } : part
      )
    );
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
    setParts([
      {
        id: "body",
        name: "Body",
        src: "/shirt-by-parts/body.png",
        x: 150,
        y: 100,
        width: 300,
        height: 400,
        zIndex: 1,
        color: "#ffffff",
        draggable: false,
      },
      {
        id: "collar",
        name: "Collar",
        src: "/shirt-by-parts/collar.png",
        x: 230,
        y: 100,
        width: 140,
        height: 100,
        zIndex: 5,
        color: "#ffffff",
        draggable: false,
      },
      {
        id: "left-sleeve",
        name: "Left Sleeve",
        src: "/shirt-by-parts/left-sleeve.png",
        x: 80,
        y: 150,
        width: 120,
        height: 200,
        zIndex: 2,
        color: "#ffffff",
        draggable: false,
      },
      {
        id: "right-sleeve",
        name: "Right Sleeve",
        src: "/shirt-by-parts/right-sleeve.png",
        x: 400,
        y: 150,
        width: 120,
        height: 200,
        zIndex: 2,
        color: "#ffffff",
        draggable: false,
      },
      {
        id: "left-cuff",
        name: "Left Cuff",
        src: "/shirt-by-parts/left-cuff.png",
        x: 80,
        y: 320,
        width: 100,
        height: 80,
        zIndex: 3,
        color: "#ffffff",
        draggable: false,
      },
      {
        id: "right-cuff",
        name: "Right Cuff",
        src: "/shirt-by-parts/right-cuff.png",
        x: 420,
        y: 320,
        width: 100,
        height: 80,
        zIndex: 3,
        color: "#ffffff",
        draggable: false,
      },
      {
        id: "buttons",
        name: "Buttons",
        src: "/shirt-by-parts/buttons.png",
        x: 285,
        y: 180,
        width: 30,
        height: 250,
        zIndex: 6,
        color: "#ffffff",
        draggable: false,
      },
    ]);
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
    link.download = "custom-shirt-design.png";
    link.href = uri;
    link.click();
  };

  const sortedParts = [...parts].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <div className="shirt-builder">
      <div className="builder-container">
        <div className="canvas-section">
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
            <Stage width={600} height={600} ref={stageRef}>
              <Layer>
                <Group>
                  {sortedParts.map((part) => (
                    <ShirtPartImage
                      key={part.id}
                      part={part}
                      isSelected={selectedPartId === part.id}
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
            <h2>Customize Shirt Parts</h2>
            <p className="subtitle">Select a part and choose a color</p>

            <div className="parts-list">
              <h3>Shirt Parts:</h3>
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
                <p>👆 Click on any shirt part to customize its color</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShirtBuilder;
