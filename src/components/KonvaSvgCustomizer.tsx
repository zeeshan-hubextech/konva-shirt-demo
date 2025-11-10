import { useState, useRef, useEffect } from "react";
import { Stage, Layer, Path, Circle, Rect, Ellipse, Line } from "react-konva";
import "./KonvaSvgCustomizer.css";

interface SvgPart {
  id: string;
  name: string;
  color: string;
  type: string;
  pathData?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  radius?: number;
  rx?: number;
  ry?: number;
  cx?: number;
  cy?: number;
  points?: number[];
  mappedId?: string;
}

interface ColorState {
  [partId: string]: string;
}

const KonvaSvgCustomizer = () => {
  const [frontSvgContent, setFrontSvgContent] = useState<string | null>(null);
  const [backSvgContent, setBackSvgContent] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<"front" | "back">("front");
  const [parts, setParts] = useState<SvgPart[]>([]);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [currentColor, setCurrentColor] = useState("#ffffff");
  const [colorState, setColorState] = useState<ColorState>({});
  const [stageSize, setStageSize] = useState({ width: 400, height: 500 });
  const frontFileInputRef = useRef<HTMLInputElement>(null);
  const backFileInputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<any>(null);

  const presetColors = [
    "#ffffff",
    "#000000",
    "#333333",
    "#3b82f6",
    "#ef4444",
    "#10b981",
    "#f59e0b",
    "#8b5cf6",
    "#ec4899",
    "#06b6d4",
    "#84cc16",
    "#f97316",
  ];

  // Load default SVGs on mount
  useEffect(() => {
    const loadDefaultSvgs = async () => {
      try {
        const frontResponse = await fetch("/sample-tshirt.svg");
        const frontText = await frontResponse.text();
        setFrontSvgContent(frontText);

        const backResponse = await fetch("/sample-tshirt-back.svg");
        const backText = await backResponse.text();
        setBackSvgContent(backText);
      } catch (error) {
        console.error("Error loading default SVGs:", error);
      }
    };

    loadDefaultSvgs();
  }, []);

  const handleFrontFileUpload = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setFrontSvgContent(content);
    };
    reader.readAsText(file);
  };

  const handleBackFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setBackSvgContent(content);
    };
    reader.readAsText(file);
  };

  // Helper function to scale SVG path data
  const scalePathData = (pathData: string, scale: number): string => {
    if (scale === 1) return pathData;

    // Scale path data by modifying coordinates
    return pathData.replace(/([+-]?\d*\.?\d+)/g, (match) => {
      const num = parseFloat(match);
      return (num * scale).toString();
    });
  };

  const parseSvg = (svgString: string) => {
    const parser = new DOMParser();
    const svgDoc = parser.parseFromString(svgString, "image/svg+xml");
    const svgElement = svgDoc.querySelector("svg");

    if (!svgElement) {
      console.error("No SVG element found");
      return;
    }

    // Get SVG viewBox or width/height
    let svgWidth = 400;
    let svgHeight = 500;

    const viewBox = svgElement.getAttribute("viewBox");
    if (viewBox) {
      const [, , width, height] = viewBox.split(" ").map(Number);
      svgWidth = width;
      svgHeight = height;
    } else {
      svgWidth = parseFloat(svgElement.getAttribute("width") || "400");
      svgHeight = parseFloat(svgElement.getAttribute("height") || "500");
    }

    // Calculate scale to fit within a reasonable container (max 600x600)
    const maxWidth = 600;
    const maxHeight = 600;
    const scale = Math.min(maxWidth / svgWidth, maxHeight / svgHeight, 1);

    setStageSize({
      width: svgWidth * scale,
      height: svgHeight * scale,
    });

    const colorableElements = svgElement.querySelectorAll(
      "path, circle, rect, polygon, ellipse, line"
    );

    const detectedParts: SvgPart[] = [];

    colorableElements.forEach((element, index) => {
      const el = element as SVGElement;
      const fill = el.getAttribute("fill");
      const stroke = el.getAttribute("stroke");

      // Skip transparent elements
      if ((fill === "none" || !fill) && (stroke === "none" || !stroke)) {
        return;
      }

      let id =
        el.getAttribute("id") ||
        el.getAttribute("data-name") ||
        `part-${index}`;

      let uniqueId = id;
      let counter = 1;
      while (detectedParts.some((p) => p.id === uniqueId)) {
        uniqueId = `${id}-${counter}`;
        counter++;
      }

      const name =
        el.getAttribute("data-name") ||
        el.getAttribute("id") ||
        el.tagName.toUpperCase() + ` ${index + 1}`;

      let originalColor = fill || stroke || "#000000";
      const storedColor = colorState[uniqueId];
      const finalColor = storedColor || originalColor;

      // Map part IDs between front and back views
      let mappedId: string | undefined;
      if (currentView === "front") {
        if (!uniqueId.includes("-back")) {
          mappedId = `${uniqueId}-back`;
        }
      } else {
        if (uniqueId.includes("-back")) {
          mappedId = uniqueId.replace("-back", "");
        }
      }

      const part: SvgPart = {
        id: uniqueId,
        name,
        color: finalColor,
        type: el.tagName.toLowerCase(),
        mappedId,
      };

      // Parse different SVG elements with scaling
      if (el.tagName === "path") {
        const originalPath = el.getAttribute("d") || "";
        part.pathData = scalePathData(originalPath, scale);
      } else if (el.tagName === "circle") {
        part.cx = parseFloat(el.getAttribute("cx") || "0") * scale;
        part.cy = parseFloat(el.getAttribute("cy") || "0") * scale;
        part.radius = parseFloat(el.getAttribute("r") || "0") * scale;
      } else if (el.tagName === "rect") {
        part.x = parseFloat(el.getAttribute("x") || "0") * scale;
        part.y = parseFloat(el.getAttribute("y") || "0") * scale;
        part.width = parseFloat(el.getAttribute("width") || "0") * scale;
        part.height = parseFloat(el.getAttribute("height") || "0") * scale;
      } else if (el.tagName === "ellipse") {
        part.cx = parseFloat(el.getAttribute("cx") || "0") * scale;
        part.cy = parseFloat(el.getAttribute("cy") || "0") * scale;
        part.rx = parseFloat(el.getAttribute("rx") || "0") * scale;
        part.ry = parseFloat(el.getAttribute("ry") || "0") * scale;
      } else if (el.tagName === "line") {
        part.points = [
          parseFloat(el.getAttribute("x1") || "0") * scale,
          parseFloat(el.getAttribute("y1") || "0") * scale,
          parseFloat(el.getAttribute("x2") || "0") * scale,
          parseFloat(el.getAttribute("y2") || "0") * scale,
        ];
      }

      detectedParts.push(part);
    });

    console.log(`Detected ${detectedParts.length} colorable parts`);

    setParts(detectedParts);
    if (detectedParts.length > 0) {
      setSelectedPartId(detectedParts[0].id);
      setCurrentColor(detectedParts[0].color);
    }
  };

  useEffect(() => {
    const currentSvg =
      currentView === "front" ? frontSvgContent : backSvgContent;
    if (currentSvg) {
      parseSvg(currentSvg);
    }
  }, [currentView, frontSvgContent, backSvgContent, colorState]);

  const handlePartClick = (partId: string) => {
    setSelectedPartId(partId);
    const part = parts.find((p) => p.id === partId);
    if (part) {
      setCurrentColor(part.color);
    }
  };

  const handleColorChange = (color: string) => {
    setCurrentColor(color);

    if (!selectedPartId) return;

    // Update parts state
    setParts((prevParts) =>
      prevParts.map((part) =>
        part.id === selectedPartId ? { ...part, color } : part
      )
    );

    // Store color in global color state
    setColorState((prevState) => ({
      ...prevState,
      [selectedPartId]: color,
    }));

    // Find the corresponding part in the other view
    const currentPart = parts.find((p) => p.id === selectedPartId);
    if (currentPart?.mappedId) {
      setColorState((prevState) => ({
        ...prevState,
        [currentPart.mappedId!]: color,
      }));
    }
  };

  const handleReset = () => {
    fetch("/sample-tshirt.svg")
      .then((r) => r.text())
      .then((text) => setFrontSvgContent(text));
    fetch("/sample-tshirt-back.svg")
      .then((r) => r.text())
      .then((text) => setBackSvgContent(text));

    setParts([]);
    setSelectedPartId(null);
    setCurrentColor("#ffffff");
    setCurrentView("front");
    setColorState({});

    if (frontFileInputRef.current) {
      frontFileInputRef.current.value = "";
    }
    if (backFileInputRef.current) {
      backFileInputRef.current.value = "";
    }
  };

  const handleExportImage = () => {
    if (!stageRef.current) return;

    const uri = stageRef.current.toDataURL();
    const link = document.createElement("a");
    link.download = `customized-${currentView}-design.png`;
    link.href = uri;
    link.click();
  };

  const renderShape = (part: SvgPart) => {
    const isSelected = selectedPartId === part.id;
    const commonProps = {
      key: part.id,
      fill: part.color,
      stroke: isSelected ? "#3b82f6" : "#333",
      strokeWidth: isSelected ? 3 : 1,
      shadowBlur: isSelected ? 10 : 0,
      shadowColor: isSelected ? "#3b82f6" : "transparent",
      onClick: () => handlePartClick(part.id),
      onTap: () => handlePartClick(part.id),
      onMouseEnter: (e: any) => {
        const container = e.target.getStage().container();
        container.style.cursor = "pointer";
      },
      onMouseLeave: (e: any) => {
        const container = e.target.getStage().container();
        container.style.cursor = "default";
      },
    };

    switch (part.type) {
      case "path":
        return (
          <Path {...commonProps} data={part.pathData} scaleX={1} scaleY={1} />
        );
      case "circle":
        return (
          <Circle
            {...commonProps}
            x={part.cx}
            y={part.cy}
            radius={part.radius}
          />
        );
      case "rect":
        return (
          <Rect
            {...commonProps}
            x={part.x}
            y={part.y}
            width={part.width}
            height={part.height}
          />
        );
      case "ellipse":
        return (
          <Ellipse
            {...commonProps}
            x={part.cx}
            y={part.cy}
            radiusX={part.rx || 0}
            radiusY={part.ry || 0}
          />
        );
      case "line":
        return <Line {...commonProps} points={part.points} />;
      default:
        return null;
    }
  };

  return (
    <div className="konva-svg-customizer">
      <div className="konva-customizer-container">
        <div className="konva-canvas-section">
          <div className="konva-display">
            <div className="konva-toolbar">
              {/* View Toggle */}
              <div className="view-toggle">
                <button
                  className={`toolbar-button ${
                    currentView === "front" ? "active" : ""
                  }`}
                  onClick={() => setCurrentView("front")}
                >
                  Front View
                </button>
                <button
                  className={`toolbar-button ${
                    currentView === "back" ? "active" : ""
                  }`}
                  onClick={() => setCurrentView("back")}
                >
                  Back View
                </button>
              </div>

              {/* Upload Options */}
              <div className="upload-options">
                <input
                  ref={frontFileInputRef}
                  type="file"
                  accept=".svg"
                  onChange={handleFrontFileUpload}
                  style={{ display: "none" }}
                />
                <button
                  className="toolbar-button"
                  onClick={() => frontFileInputRef.current?.click()}
                  title="Upload front view SVG"
                >
                  Upload Front
                </button>

                <input
                  ref={backFileInputRef}
                  type="file"
                  accept=".svg"
                  onChange={handleBackFileUpload}
                  style={{ display: "none" }}
                />
                <button
                  className="toolbar-button"
                  onClick={() => backFileInputRef.current?.click()}
                  title="Upload back view SVG"
                >
                  Upload Back
                </button>
              </div>

              {/* Reset and Export */}
              <div className="action-buttons">
                <button onClick={handleReset} className="toolbar-button">
                  Reset to Default
                </button>
                <button
                  onClick={handleExportImage}
                  className="toolbar-button export"
                >
                  Export as PNG
                </button>
              </div>
            </div>

            <div className="konva-stage-container">
              <Stage
                width={stageSize.width}
                height={stageSize.height}
                ref={stageRef}
              >
                <Layer>{parts.map((part) => renderShape(part))}</Layer>
              </Stage>
            </div>

            {parts.length === 0 && (
              <div className="no-parts-message">
                <p>⚠️ No colorable parts detected in this SVG</p>
                <p style={{ fontSize: "0.9rem", color: "#666" }}>
                  Make sure your SVG has elements with fill or stroke attributes
                </p>
              </div>
            )}
          </div>
        </div>

        {parts.length > 0 && (
          <div className="konva-controls-section">
            <div className="konva-color-picker">
              <h2>Customize Colors</h2>
              <p className="view-indicator">
                Editing:{" "}
                <strong>
                  {currentView === "front" ? "Front" : "Back"} View
                </strong>
              </p>

              <div className="konva-parts-list">
                <h3>Select Part:</h3>
                <div className="parts-scroll">
                  {parts.map((part) => (
                    <button
                      key={part.id}
                      className={`konva-part-button ${
                        selectedPartId === part.id ? "active" : ""
                      }`}
                      onClick={() => handlePartClick(part.id)}
                    >
                      <span
                        className="konva-part-color-preview"
                        style={{ backgroundColor: part.color }}
                      />
                      <span className="konva-part-name">{part.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {selectedPartId && (
                <div className="color-section">
                  <h3>
                    Color for:{" "}
                    {parts.find((p) => p.id === selectedPartId)?.name}
                  </h3>

                  <div className="custom-color">
                    <label htmlFor="konvaColorInput">Custom Color: </label>
                    <input
                      id="konvaColorInput"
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
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default KonvaSvgCustomizer;
