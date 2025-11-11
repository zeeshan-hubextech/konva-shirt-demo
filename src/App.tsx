import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./App.css";
import Navigation from "./components/Navigation";
import SvgCustomizer from "./components/SvgCustomizer";
import KonvaSvgCustomizer from "./components/KonvaSvgCustomizer";
import ProductBuilder from "./components/ProductBuilder";
import SavedDesigns from "./components/SavedDesigns";

function App() {
  return (
    <Router>
      <div className="app">
        <Navigation />
        <Routes>
          <Route
            path="/"
            element={
              <>
                <h1>SVG Designer</h1>
                <p className="page-description">
                  Upload your own SVG file and customize its colors
                </p>
                <SvgCustomizer />
              </>
            }
          />
          <Route
            path="/svg-designer"
            element={
              <>
                <h1>SVG Designer</h1>
                <p className="page-description">
                  Upload your own SVG file and customize its colors
                </p>
                <SvgCustomizer />
              </>
            }
          />
          <Route
            path="/konva-designer"
            element={
              <>
                <h1>Konva SVG Designer</h1>
                <p className="page-description">
                  Canvas-based SVG customizer using Konva.js and React Konva
                </p>
                <KonvaSvgCustomizer />
              </>
            }
          />
          <Route
            path="/product-builder"
            element={
              <>
                <h1>🎨 Professional Product Builder</h1>
                <p className="page-description">
                  Build and customize products from individual parts - Choose
                  between Shirt, Shoe, and more!
                </p>
                <ProductBuilder />
              </>
            }
          />
          <Route path="/builder" element={<ProductBuilder />} />
          <Route path="/builder/:designId" element={<ProductBuilder />} />
          <Route path="/saved-designs" element={<SavedDesigns />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
