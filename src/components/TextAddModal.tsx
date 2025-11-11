import { useState } from "react";
import "./TextAddModal.css";

interface TextAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (text: string) => void;
}

const TextAddModal = ({ isOpen, onClose, onAdd }: TextAddModalProps) => {
  const [text, setText] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onAdd(text.trim());
      setText("");
      onClose();
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="text-modal-backdrop" onClick={handleBackdropClick}>
      <div className="text-modal">
        <div className="text-modal-header">
          <h2>Add Text</h2>
          <button className="text-modal-close" onClick={onClose} type="button">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="text-modal-form">
          <div className="text-modal-body">
            <label htmlFor="text-input">Enter your text:</label>
            <textarea
              id="text-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type something..."
              rows={4}
              autoFocus
            />
          </div>

          <div className="text-modal-footer">
            <button type="button" onClick={onClose} className="btn-cancel">
              Cancel
            </button>
            <button type="submit" className="btn-done" disabled={!text.trim()}>
              DONE
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TextAddModal;
