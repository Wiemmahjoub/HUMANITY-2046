
import './App.css'

function App() {
  return (
    <main className="welcome-page">
      <nav className="navbar">
        <div className="brand">
          <span className="brand-symbol">H.</span>
          <span>HUMANITY 2046</span>
        </div>

        <span className="nav-label">THE MUSEUM OF HUMAN ACHIEVEMENTS</span>

        <span className="nav-year">2006 — 2046</span>
      </nav>

      <section className="hero-section">
        <p className="eyebrow">A JOURNEY THROUGH HUMAN PROGRESS</p>

        <h1>
          HUMANITY
          <span>2046</span>
        </h1>

        <p className="hero-description">
          Forty years of discoveries, innovation and human achievements.
          Explore the past, understand the present and imagine the future.
        </p>

        <button className="enter-button">
          ENTER THE MUSEUM <span>→</span>
        </button>

        <p className="scroll-label">SCROLL TO EXPLORE</p>
      </section>

      <footer className="welcome-footer">
        <span>AN IMMERSIVE DIGITAL EXPERIENCE</span>
        <span>EST. 2046</span>
      </footer>
    </main>
  )
}

export default App
