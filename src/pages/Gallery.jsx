
import "../styles/Gallery.css";

const themes = [
  {
    id: 1,
    title: "HUMAN HEALTH",
    subtitle: "The evolution of medicine and life",
    years: "2006 — 2046",
    number: "01",
    className: "health",
  },
  {
    id: 2,
    title: "OUR PLANET",
    subtitle: "Protecting the world we share",
    years: "2006 — 2046",
    number: "02",
    className: "planet",
  },
  {
    id: 3,
    title: "HUMAN INTELLIGENCE",
    subtitle: "Artificial intelligence and innovation",
    years: "2006 — 2046",
    number: "03",
    className: "intelligence",
  },
  {
    id: 4,
    title: "KNOWLEDGE FOR ALL",
    subtitle: "Education, science and discovery",
    years: "2006 — 2046",
    number: "04",
    className: "knowledge",
  },
  {
    id: 5,
    title: "BEYOND EARTH",
    subtitle: "Exploring the universe",
    years: "2006 — 2046",
    number: "05",
    className: "space",
  },
  {
    id: 6,
    title: "HUMANITY TOGETHER",
    subtitle: "Culture, society and solidarity",
    years: "2006 — 2046",
    number: "06",
    className: "humanity",
  },
];

function Gallery({ onSelectTheme, onExit }) {
  return (
    <main className="gallery-page">

      <div className="gallery-atmosphere"></div>

      <header className="gallery-header">
        <button className="gallery-brand" onClick={onExit}>
          <span className="gallery-logo">H.</span>
          HUMANITY 2046
        </button>

        <div className="gallery-location">
          THE GRAND EXHIBITION HALL
        </div>

        <div className="gallery-counter">
          SIX WORLDS <span>·</span> ONE HUMANITY
        </div>
      </header>

      <section className="gallery-intro">
        <p className="gallery-eyebrow">WELCOME, EXPLORER</p>

        <h1>
          Discover the
          <span>Human Journey</span>
        </h1>

        <p>
          Six worlds. Forty years of progress.
          Choose a painting and begin your journey through
          humanity's greatest achievements.
        </p>
      </section>

      <section className="museum-interior">

        <div className="gallery-wall gallery-wall-left">
          {themes.slice(0, 3).map((theme) => (
            <button
              key={theme.id}
              className="painting"
              onClick={() => onSelectTheme(theme)}
            >
              <span className="painting-number">{theme.number}</span>

              <span className={`artwork ${theme.className}`}>
                <span className="artwork-shape shape-one"></span>
                <span className="artwork-shape shape-two"></span>
                <span className="artwork-shape shape-three"></span>
                <span className="artwork-glow"></span>
              </span>

              <span className="painting-caption">
                <strong>{theme.title}</strong>
                <small>{theme.subtitle}</small>
              </span>
            </button>
          ))}
        </div>

        <div className="gallery-perspective">

          <div className="gallery-back-wall">
            <div className="back-wall-title">
              <span>THE HUMAN STORY</span>
              <strong>2006 — 2046</strong>
            </div>

            <div className="central-emblem">
              <span>H</span>
            </div>

            <p className="back-wall-quote">
              "The future is created by what we discover today."
            </p>
          </div>

          <div className="gallery-floor">
            <div className="floor-reflection"></div>
          </div>

        </div>

        <div className="gallery-wall gallery-wall-right">
          {themes.slice(3, 6).map((theme) => (
            <button
              key={theme.id}
              className="painting"
              onClick={() => onSelectTheme(theme)}
            >
              <span className="painting-number">{theme.number}</span>

              <span className={`artwork ${theme.className}`}>
                <span className="artwork-shape shape-one"></span>
                <span className="artwork-shape shape-two"></span>
                <span className="artwork-shape shape-three"></span>
                <span className="artwork-glow"></span>
              </span>

              <span className="painting-caption">
                <strong>{theme.title}</strong>
                <small>{theme.subtitle}</small>
              </span>
            </button>
          ))}
        </div>

      </section>

      <footer className="gallery-footer">
        <span>SELECT A PAINTING TO EXPLORE</span>
        <span>HUMANITY 2046 — DIGITAL MUSEUM</span>
      </footer>

    </main>
  );
}

export default Gallery;
