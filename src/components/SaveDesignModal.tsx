import { useState } from "react";
import "./SaveDesignModal.css";

interface SaveDesignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
  existingName?: string;
}

const SaveDesignModal = ({
  isOpen,
  onClose,
  onSave,
  existingName = "",
}: SaveDesignModalProps) => {
  const [designName, setDesignName] = useState(existingName);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (designName.trim()) {
      onSave(designName.trim());
      setDesignName("");
      onClose();
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="save-modal-backdrop" onClick={handleBackdropClick}>
      <div className="save-modal-content">
        <h2>Save Design</h2>
        <form onSubmit={handleSubmit}>
          <div className="save-modal-input-group">
            <label htmlFor="designName">Design Name:</label>
            <input
              id="designName"
              type="text"
              value={designName}
              onChange={(e) => setDesignName(e.target.value)}
              placeholder="Enter design name"
              autoFocus
              maxLength={50}
            />
          </div>
          <div className="save-modal-actions">
            <button
              type="button"
              className="save-modal-cancel"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="save-modal-save"
              disabled={!designName.trim()}
            >
              💾 Save Design
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SaveDesignModal;
