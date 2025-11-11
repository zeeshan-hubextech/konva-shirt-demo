import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { SavedDesign } from "../types/savedDesign";
import { getAllDesigns, deleteDesign } from "../utils/storage";
import "./SavedDesigns.css";

const SavedDesigns = () => {
  const navigate = useNavigate();
  const [designs, setDesigns] = useState<SavedDesign[]>([]);

  useEffect(() => {
    loadDesigns();
  }, []);

  const loadDesigns = () => {
    const allDesigns = getAllDesigns();
    // Sort by most recent first
    allDesigns.sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    setDesigns(allDesigns);
  };

  const handleEdit = (designId: string) => {
    navigate(`/builder/${designId}`);
  };

  const handleDelete = (designId: string, designName: string) => {
    if (window.confirm(`Are you sure you want to delete "${designName}"?`)) {
      deleteDesign(designId);
      loadDesigns();
    }
  };

  const handleNewDesign = () => {
    navigate("/builder");
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="saved-designs-page">
      <div className="saved-designs-header">
        <h1>My Saved Designs</h1>
        <button className="new-design-button" onClick={handleNewDesign}>
          ➕ Create New Design
        </button>
      </div>

      {designs.length === 0 ? (
        <div className="no-designs">
          <div className="no-designs-icon">📦</div>
          <h2>No saved designs yet</h2>
          <p>Create your first custom design and save it!</p>
          <button className="create-first-button" onClick={handleNewDesign}>
            Create Your First Design
          </button>
        </div>
      ) : (
        <div className="designs-grid">
          {designs.map((design) => (
            <div key={design.id} className="design-card">
              <div className="design-thumbnail">
                <img src={design.thumbnail} alt={design.name} />
              </div>
              <div className="design-info">
                <h3 className="design-name">{design.name}</h3>
                <p className="design-product">{design.productName}</p>
                <p className="design-date">
                  Updated: {formatDate(design.updatedAt)}
                </p>
              </div>
              <div className="design-actions">
                <button
                  className="edit-button"
                  onClick={() => handleEdit(design.id)}
                  title="Edit design"
                >
                  ✏️ Edit
                </button>
                <button
                  className="delete-button"
                  onClick={() => handleDelete(design.id, design.name)}
                  title="Delete design"
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedDesigns;
