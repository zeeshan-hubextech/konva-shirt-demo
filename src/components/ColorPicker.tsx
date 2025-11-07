import { ShirtPart, ShirtColors } from "../types/shirt";
import "./ColorPicker.css";

interface ColorPickerProps {
  selectedPart: ShirtPart;
  currentColor: string;
  onColorChange: (color: string) => void;
  onPartSelect: (part: ShirtPart) => void;
  colors: ShirtColors;
}

const partLabels: Record<ShirtPart, string> = {
  body: "Body",
  collar: "Collar",
  buttons: "Buttons",
  leftSleeve: "Left Sleeve",
  rightSleeve: "Right Sleeve",
  leftCuff: "Left Cuff",
  rightCuff: "Right Cuff",
};

const presetColors = [
  "#ffffff", // White
  "#000000", // Black
  "#333333", // Dark Gray
  "#3b82f6", // Blue
  "#ef4444", // Red
  "#10b981", // Green
  "#f59e0b", // Yellow
  "#8b5cf6", // Purple
  "#ec4899", // Pink
  "#06b6d4", // Cyan
  "#84cc16", // Lime
  "#f97316", // Orange
];

const ColorPicker = ({
  selectedPart,
  currentColor,
  onColorChange,
  onPartSelect,
  colors,
}: ColorPickerProps) => {
  return (
    <div className="color-picker">
      <h2>Customize Your Shirt</h2>

      <div className="part-selector">
        <h3>Select Part:</h3>
        <div className="parts-grid">
          {(Object.keys(partLabels) as ShirtPart[]).map((part) => (
            <button
              key={part}
              className={`part-button ${selectedPart === part ? "active" : ""}`}
              onClick={() => onPartSelect(part)}
            >
              <span
                className="part-color-preview"
                style={{ backgroundColor: colors[part] }}
              />
              {partLabels[part]}
            </button>
          ))}
        </div>
      </div>

      <div className="color-section">
        <h3>Selected: {partLabels[selectedPart]}</h3>

        <div className="custom-color">
          <label htmlFor="colorInput">Custom Color: </label>
          <input
            id="colorInput"
            type="color"
            value={currentColor}
            onChange={(e) => onColorChange(e.target.value)}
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
                onClick={() => onColorChange(color)}
                title={color}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ColorPicker;
