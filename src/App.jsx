
import { useState } from "react";
import Home from "./pages/Home";
import Gallery from "./pages/Gallery";

function App() {
  const [currentPage, setCurrentPage] = useState("home");
  const [selectedTheme, setSelectedTheme] = useState(null);

  const handleSelectTheme = (theme) => {
    setSelectedTheme(theme);
    setCurrentPage("room");
  };

  return (
    <>
      {currentPage === "home" && (
        <Home
          onEnter={() => setCurrentPage("gallery")}
        />
      )}

      {currentPage === "gallery" && (
        <Gallery
          onSelectTheme={handleSelectTheme}
          onExit={() => setCurrentPage("home")}
        />
      )}

      {currentPage === "room" && selectedTheme && (
        <main
          style={{
            minHeight: "100vh",
            background: "#101820",
            color: "#D6C5A5",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "20px",
            textAlign: "center",
            padding: "30px"
          }}
        >
          <p>YOUR SELECTED EXHIBITION</p>

          <h1>{selectedTheme.title}</h1>

          <p>{selectedTheme.subtitle}</p>

          <button
            onClick={() => setCurrentPage("gallery")}
          >
            Back to the Gallery
          </button>
        </main>
      )}
    </>
  );
}

export default App;
