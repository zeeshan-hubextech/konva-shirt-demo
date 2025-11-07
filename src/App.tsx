import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./App.css";
import Navigation from "./components/Navigation";
import SvgCustomizer from "./components/SvgCustomizer";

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
        </Routes>
      </div>
    </Router>
  );
}

export default App;
