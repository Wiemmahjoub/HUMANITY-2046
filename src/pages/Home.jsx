
import { useState } from "react";
import "../styles/Home.css";

function Home({ onEnter }) {
  const [entering, setEntering] = useState(false);

  const handleEnter = () => {
    if (entering) return;

    setEntering(true);

    setTimeout(() => {
      onEnter();
    }, 1100);
  };

  return (
    <main className={`home-page ${entering ? "entering" : ""}`}>

      {/* Real museum photograph */}
      <div className="museum-background"></div>
      <div className="museum-overlay"></div>

      {/* Navigation */}
      <header className="home-header">
        <div className="home-logo">
          <span className="logo-symbol">H.</span>
          <span>HUMANITY 2046</span>
        </div>

        <span className="header-label">
          THE MUSEUM OF HUMAN ACHIEVEMENTS
        </span>

        <span className="header-date">
          2006 — 2046
        </span>
      </header>

      {/* Main welcome content */}
      <section className="home-content">

        <div className="intro-text">

          <p className="overline">
            A JOURNEY THROUGH HUMAN PROGRESS
          </p>

          <h1>
            HUMANITY
            <span>2046</span>
          </h1>

          <div className="gold-line"></div>

          <p className="intro-description">
            Forty years. Countless discoveries.
            One shared future.
          </p>

          <p className="intro-secondary">
            Step inside a journey through human achievements.
            Discover the past, celebrate the present,
            and explore the possibilities of tomorrow.
          </p>

          <button
            className="enter-button"
            onClick={handleEnter}
            disabled={entering}
          >
            <span>ENTER THE MUSEUM</span>
            <span className="enter-arrow">→</span>
          </button>

          <p className="entrance-hint">
            YOUR JOURNEY BEGINS HERE
          </p>

        </div>

        {/* Entrance visual marker */}
        <div className="entrance-marker">
          <div className="marker-ring"></div>
          <span>THE GRAND ENTRANCE</span>
        </div>

      </section>

      <footer className="home-footer">
        <span>AN IMMERSIVE DIGITAL EXPERIENCE</span>
        <span>EST. 2046</span>
      </footer>

      {entering && (
        <div className="entrance-transition">
          <span>WELCOME TO HUMANITY 2046</span>
        </div>
      )}

    </main>
  );
}

export default Home;
