import { useState, useRef, useEffect } from "react";
import "./SvgCustomizer.css";

interface SvgPart {
  id: string;
  name: string;
  color: string;
  mappedId?: string; // ID of corresponding part in other view (front/back)
}

interface ColorState {
  [partId: string]: string;
}

const SvgCustomizer = () => {
  const [frontSvgContent, setFrontSvgContent] = useState<string | null>(null);
  const [backSvgContent, setBackSvgContent] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<"front" | "back">("front");
  const [parts, setParts] = useState<SvgPart[]>([]);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [currentColor, setCurrentColor] = useState("#ffffff");
  // Store colors for all parts in both views
  const [colorState, setColorState] = useState<ColorState>({});
  const svgContainerRef = useRef<HTMLDivElement>(null);
  const frontFileInputRef = useRef<HTMLInputElement>(null);
  const backFileInputRef = useRef<HTMLInputElement>(null);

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

  const processSvg = (svgString: string) => {
    if (!svgContainerRef.current) {
      console.error("SVG container ref is not available");
      return;
    }

    // Clear existing content
    svgContainerRef.current.innerHTML = svgString;

    const svgElement = svgContainerRef.current.querySelector("svg");
    if (!svgElement) {
      console.error("No SVG element found in the uploaded file");
      return;
    }

    // Ensure viewBox is set for proper scaling
    if (!svgElement.getAttribute("viewBox")) {
      const width = svgElement.getAttribute("width") || "800";
      const height = svgElement.getAttribute("height") || "800";
      const numWidth = parseFloat(width.toString());
      const numHeight = parseFloat(height.toString());
      svgElement.setAttribute("viewBox", `0 0 ${numWidth} ${numHeight}`);
    }

    // Remove fixed width/height attributes to make it responsive
    svgElement.removeAttribute("width");
    svgElement.removeAttribute("height");

    // Make SVG responsive and contained
    svgElement.style.width = "100%";
    svgElement.style.height = "100%";
    svgElement.style.maxWidth = "100%";
    svgElement.style.maxHeight = "100%";
    svgElement.style.display = "block";
    svgElement.style.objectFit = "contain";

    // Find all colorable elements (paths, circles, rects, polygons, etc.)
    const colorableElements = svgElement.querySelectorAll(
      "path, circle, rect, polygon, ellipse, line"
    );

    const detectedParts: SvgPart[] = [];

    colorableElements.forEach((element, index) => {
      const el = element as SVGElement;

      // Get computed style to check actual colors
      const computedStyle = window.getComputedStyle(el);
      const fill = el.getAttribute("fill") || computedStyle.fill;
      const stroke = el.getAttribute("stroke") || computedStyle.stroke;

      // Skip completely transparent elements
      if ((fill === "none" || !fill) && (stroke === "none" || !stroke)) {
        return;
      }

      // Generate or use existing ID
      let id =
        el.getAttribute("id") ||
        el.getAttribute("data-name") ||
        `part-${index}`;

      // Make sure ID is unique
      let uniqueId = id;
      let counter = 1;
      while (detectedParts.some((p) => p.id === uniqueId)) {
        uniqueId = `${id}-${counter}`;
        counter++;
      }

      el.setAttribute("id", uniqueId);
      el.setAttribute("data-part-id", uniqueId);

      // Get name from various sources
      const name =
        el.getAttribute("data-name") ||
        el.getAttribute("inkscape:label") ||
        el.getAttribute("id") ||
        el.tagName.toUpperCase() + ` ${index + 1}`;

      // Store original color - prefer fill over stroke
      let originalColor = "#000000";
      if (fill && fill !== "none") {
        originalColor = rgbToHex(fill);
      } else if (stroke && stroke !== "none") {
        originalColor = rgbToHex(stroke);
      }

      // Check if we have a stored color for this part, otherwise use original
      const storedColor = colorState[uniqueId];
      const finalColor = storedColor || originalColor;

      // Apply the stored color to the element
      if (storedColor) {
        applyColorToElement(el, storedColor);
      }

      // Map part IDs between front and back views
      // Convention: parts with similar base names are mapped
      // e.g., "body" <-> "body-back", "left-sleeve" <-> "left-sleeve-back"
      let mappedId: string | undefined;
      if (currentView === "front") {
        // For front view, map to back by adding "-back"
        if (!uniqueId.includes("-back")) {
          mappedId = `${uniqueId}-back`;
        }
      } else {
        // For back view, map to front by removing "-back"
        if (uniqueId.includes("-back")) {
          mappedId = uniqueId.replace("-back", "");
        }
      }

      detectedParts.push({
        id: uniqueId,
        name,
        color: finalColor,
        mappedId,
      });

      // Make element interactive
      el.style.cursor = "pointer";
      el.style.transition = "all 0.2s";
    });

    console.log(`Detected ${detectedParts.length} colorable parts`);

    setParts(detectedParts);
    if (detectedParts.length > 0) {
      setSelectedPartId(detectedParts[0].id);
      setCurrentColor(detectedParts[0].color);
    }
  };

  // Helper function to convert rgb/rgba to hex
  const rgbToHex = (rgb: string): string => {
    // If already hex, return it
    if (rgb.startsWith("#")) return rgb;

    // Handle rgb/rgba format
    const result = rgb.match(/\d+/g);
    if (!result) return "#000000";

    const r = parseInt(result[0]);
    const g = parseInt(result[1]);
    const b = parseInt(result[2]);

    return (
      "#" +
      [r, g, b]
        .map((x) => {
          const hex = x.toString(16);
          return hex.length === 1 ? "0" + hex : hex;
        })
        .join("")
    );
  };

  const handlePartClick = (partId: string) => {
    setSelectedPartId(partId);
    const part = parts.find((p) => p.id === partId);
    if (part) {
      setCurrentColor(part.color);
    }
  };

  const handleColorChange = (color: string) => {
    setCurrentColor(color);

    if (!selectedPartId || !svgContainerRef.current) return;

    const element = svgContainerRef.current.querySelector(
      `[data-part-id="${selectedPartId}"]`
    ) as SVGElement;

    if (element) {
      applyColorToElement(element, color);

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

      // Find the corresponding part in the other view (if exists)
      const currentPart = parts.find((p) => p.id === selectedPartId);
      if (currentPart?.mappedId) {
        // Store color for the mapped part as well
        setColorState((prevState) => ({
          ...prevState,
          [currentPart.mappedId!]: color,
        }));

        // Update the color in the opposite view's SVG stored in state
        updateOppositeViewColor(currentPart.mappedId, color);
      }
    }
  };

  const applyColorToElement = (element: SVGElement, color: string) => {
    const currentFill = element.getAttribute("fill");
    const currentStroke = element.getAttribute("stroke");

    // Update fill if it exists and is not 'none'
    if (currentFill && currentFill !== "none") {
      element.setAttribute("fill", color);
      element.style.fill = color;
    }
    // If no fill or fill is none, update stroke
    else if (currentStroke && currentStroke !== "none") {
      element.setAttribute("stroke", color);
      element.style.stroke = color;
    }
    // If neither fill nor stroke, set fill
    else {
      element.setAttribute("fill", color);
      element.style.fill = color;
    }
  };

  const updateOppositeViewColor = (partId: string, color: string) => {
    const isCurrentlyFront = currentView === "front";
    const oppositeSvgContent = isCurrentlyFront
      ? backSvgContent
      : frontSvgContent;

    if (!oppositeSvgContent) return;

    // Parse the opposite SVG to update color
    const parser = new DOMParser();
    const svgDoc = parser.parseFromString(oppositeSvgContent, "image/svg+xml");
    const element = svgDoc.querySelector(
      `[data-part-id="${partId}"]`
    ) as SVGElement;

    if (element) {
      applyColorToElement(element, color);

      // Serialize back to string and update state
      const serializer = new XMLSerializer();
      const updatedSvg = serializer.serializeToString(svgDoc.documentElement);

      if (isCurrentlyFront) {
        setBackSvgContent(updatedSvg);
      } else {
        setFrontSvgContent(updatedSvg);
      }
    }
  };

  const handleReset = () => {
    // Reload the default SVGs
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
    setColorState({}); // Clear all stored colors

    if (frontFileInputRef.current) {
      frontFileInputRef.current.value = "";
    }
    if (backFileInputRef.current) {
      backFileInputRef.current.value = "";
    }
  };

  const handleExportSvg = () => {
    if (!svgContainerRef.current) return;

    const svgElement = svgContainerRef.current.querySelector("svg");
    if (!svgElement) return;

    const svgData = new XMLSerializer().serializeToString(svgElement);
    const blob = new Blob([svgData], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "customized-design.svg";
    link.click();

    URL.revokeObjectURL(url);
  };

  // Update selected part highlight
  useEffect(() => {
    if (!svgContainerRef.current) return;

    const allElements =
      svgContainerRef.current.querySelectorAll("[data-part-id]");
    allElements.forEach((el) => {
      const svgEl = el as SVGElement;
      if (svgEl.getAttribute("data-part-id") === selectedPartId) {
        svgEl.style.filter = "drop-shadow(0 0 4px rgba(0, 0, 0, 0.5))";
        const currentStrokeWidth = svgEl.getAttribute("stroke-width") || "1";
        svgEl.setAttribute("data-original-stroke", currentStrokeWidth);
        svgEl.style.strokeWidth = "3";
      } else {
        svgEl.style.filter = "none";
        const originalStrokeWidth = svgEl.getAttribute("data-original-stroke");
        if (originalStrokeWidth) {
          svgEl.style.strokeWidth = originalStrokeWidth;
        } else {
          svgEl.style.strokeWidth = "";
        }
      }
    });
  }, [selectedPartId]);

  // Process SVG when content or view changes
  useEffect(() => {
    const currentSvg =
      currentView === "front" ? frontSvgContent : backSvgContent;
    if (currentSvg && svgContainerRef.current) {
      processSvg(currentSvg);
    }
  }, [currentView, frontSvgContent, backSvgContent]);

  // Add click handlers to SVG parts
  useEffect(() => {
    if (!svgContainerRef.current || parts.length === 0) return;

    const handleClick = (e: Event) => {
      const target = e.target as SVGElement;
      const partId = target.getAttribute("data-part-id");
      if (partId) {
        setSelectedPartId(partId);
        const part = parts.find((p) => p.id === partId);
        if (part) {
          setCurrentColor(part.color);
        }
      }
    };

    const handleMouseEnter = (e: Event) => {
      const target = e.target as SVGElement;
      const partId = target.getAttribute("data-part-id");
      if (partId && partId !== selectedPartId) {
        target.style.opacity = "0.8";
      }
    };

    const handleMouseLeave = (e: Event) => {
      const target = e.target as SVGElement;
      target.style.opacity = "1";
    };

    const svgContainer = svgContainerRef.current;
    const allElements = svgContainer.querySelectorAll("[data-part-id]");

    allElements.forEach((el) => {
      el.addEventListener("click", handleClick);
      el.addEventListener("mouseenter", handleMouseEnter);
      el.addEventListener("mouseleave", handleMouseLeave);
    });

    return () => {
      allElements.forEach((el) => {
        el.removeEventListener("click", handleClick);
        el.removeEventListener("mouseenter", handleMouseEnter);
        el.removeEventListener("mouseleave", handleMouseLeave);
      });
    };
  }, [parts, selectedPartId]);

  return (
    <div className="svg-customizer">
      <div className="svg-customizer-container">
        <div className="svg-canvas-section">
          <div className="svg-display">
            <div className="svg-toolbar">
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
                  onClick={handleExportSvg}
                  className="toolbar-button export"
                >
                  Export {currentView === "front" ? "Front" : "Back"} SVG
                </button>
              </div>
            </div>

            <div ref={svgContainerRef} className="svg-container" />

            {((currentView === "front" && frontSvgContent) ||
              (currentView === "back" && backSvgContent)) &&
              parts.length === 0 && (
                <div className="no-parts-message">
                  <p>⚠️ No colorable parts detected in this SVG</p>
                  <p style={{ fontSize: "0.9rem", color: "#666" }}>
                    Make sure your SVG has elements with fill or stroke
                    attributes
                  </p>
                </div>
              )}
          </div>
        </div>

        {parts.length > 0 && (
          <div className="svg-controls-section">
            <div className="svg-color-picker">
              <h2>Customize Colors</h2>
              <p className="view-indicator">
                Editing:{" "}
                <strong>
                  {currentView === "front" ? "Front" : "Back"} View
                </strong>
              </p>

              <div className="svg-parts-list">
                <h3>Select Part:</h3>
                <div className="parts-scroll">
                  {parts.map((part) => (
                    <button
                      key={part.id}
                      className={`svg-part-button ${
                        selectedPartId === part.id ? "active" : ""
                      }`}
                      onClick={() => handlePartClick(part.id)}
                    >
                      <span
                        className="svg-part-color-preview"
                        style={{ backgroundColor: part.color }}
                      />
                      <span className="svg-part-name">{part.name}</span>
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
                    <label htmlFor="svgColorInput">Custom Color: </label>
                    <input
                      id="svgColorInput"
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

export default SvgCustomizer;
