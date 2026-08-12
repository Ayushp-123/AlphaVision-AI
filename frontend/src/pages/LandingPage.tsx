import { Link } from "react-router-dom";

function LandingPage() {
  return (
    <div className="landing-page">

      {/* Navbar */}
      <header className="landing-navbar">
        <Link to="/" className="landing-brand">
          <span className="brand-symbol">A</span>

          <span>
            <strong>AlphaVision</strong>
            <small>AI</small>
          </span>
        </Link>

        <nav className="landing-nav">
          <a href="#about">About</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
        </nav>

        <div className="landing-actions">
          <Link
            to="/login"
            className="login-link"
          >
            Login
          </Link>

          <Link
            to="/app"
            className="primary-button"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main>

        <section className="landing-hero">
          <div className="hero-copy">

            <span className="hero-badge">
              BUILT FOR THE INDIAN MARKET
            </span>

            <h1>
              See the market
              <span className="hero-gradient">
                differently.
              </span>
            </h1>

            <p>
              AlphaVision AI brings Indian market data,
              technical analysis, fundamentals, risk
              intelligence and AI-powered research into
              one intelligent workspace.
            </p>

            <div className="hero-actions">

              <Link
                to="/app"
                className="hero-primary"
              >
                Explore AlphaVision
                <span>→</span>
              </Link>

              <a
                href="#how-it-works"
                className="hero-secondary"
              >
                See how it works
              </a>

            </div>

            <div className="hero-trust">
              <span>● NSE focused</span>
              <span>● Data driven</span>
              <span>● AI assisted</span>
            </div>

          </div>

          {/* Hero visual */}
          <div className="hero-visual">

            <div className="hero-glow" />

            <div className="market-preview">

              <div className="preview-header">
                <div>
                  <span>MARKET INTELLIGENCE</span>
                  <strong>RELIANCE INDUSTRIES</strong>
                </div>

                <span className="preview-status">
                  LIVE
                </span>
              </div>

              <div className="preview-price">
                <strong>₹1,329.00</strong>

                <span>
                  +0.39%
                </span>
              </div>

              <div className="preview-chart">
                <div className="chart-grid" />

                <svg
                  viewBox="0 0 520 190"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient
                      id="chartFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#2563eb"
                        stopOpacity="0.22"
                      />

                      <stop
                        offset="100%"
                        stopColor="#2563eb"
                        stopOpacity="0"
                      />
                    </linearGradient>
                  </defs>

                  <path
                    d="M0 160 C55 146 68 151 110 126 C145 105 160 122 190 94 C220 66 246 94 275 75 C310 54 338 73 365 57 C395 39 415 55 442 35 C470 17 492 27 520 12 L520 190 L0 190 Z"
                    fill="url(#chartFill)"
                  />

                  <path
                    d="M0 160 C55 146 68 151 110 126 C145 105 160 122 190 94 C220 66 246 94 275 75 C310 54 338 73 365 57 C395 39 415 55 442 35 C470 17 492 27 520 12"
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="3"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>

              <div className="preview-metrics">

                <div>
                  <small>RSI 14</small>
                  <strong>65.67</strong>
                  <span>Neutral</span>
                </div>

                <div>
                  <small>MACD</small>
                  <strong>+5.77</strong>
                  <span className="metric-positive">
                    Bullish
                  </span>
                </div>

                <div>
                  <small>VOLATILITY</small>
                  <strong>21.39%</strong>
                  <span>Moderate</span>
                </div>

              </div>

            </div>

          </div>
        </section>

        {/* About */}
        <section
          id="about"
          className="landing-section about-section"
        >
          <span className="section-kicker">
            WHAT IS ALPHAVISION?
          </span>

          <h2>
            From market data
            <br />
            to market understanding.
          </h2>

          <p className="section-description">
            Financial data is everywhere.
            Understanding it is the hard part.
            AlphaVision combines data, analysis and
            context so you can research an Indian stock
            without jumping between multiple tools.
          </p>
        </section>

        {/* Features */}
        <section
          id="features"
          className="landing-section"
        >
          <div className="section-heading">
            <div>
              <span className="section-kicker">
                THE PLATFORM
              </span>

              <h2>
                Everything you need
                <br />
                to research a stock.
              </h2>
            </div>

            <p>
              Built around the way investors actually
              research companies.
            </p>
          </div>

          <div className="feature-grid">

            <article className="feature-card feature-large">
              <span className="feature-number">
                01
              </span>

              <h3>
                Market Intelligence
              </h3>

              <p>
                Explore Indian equities with historical
                market data, price action and context.
              </p>

              <div className="feature-visual market-bars">
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>
            </article>

            <article className="feature-card">
              <span className="feature-number">
                02
              </span>

              <h3>
                Technical Analysis
              </h3>

              <p>
                RSI, MACD, moving averages, volatility
                and trend analysis in one place.
              </p>
            </article>

            <article className="feature-card">
              <span className="feature-number">
                03
              </span>

              <h3>
                Fundamental Research
              </h3>

              <p>
                Understand valuation, profitability,
                financial health and business quality.
              </p>
            </article>

            <article className="feature-card">
              <span className="feature-number">
                04
              </span>

              <h3>
                AI Intelligence
              </h3>

              <p>
                Turn multiple signals into explanations
                that are easier to understand.
              </p>
            </article>

            <article className="feature-card">
              <span className="feature-number">
                05
              </span>

              <h3>
                Portfolio Intelligence
              </h3>

              <p>
                Understand performance, diversification
                and portfolio risk.
              </p>
            </article>

          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="landing-section workflow-section"
        >
          <div className="section-heading">
            <div>
              <span className="section-kicker">
                HOW IT WORKS
              </span>

              <h2>
                Data in.
                <br />
                Intelligence out.
              </h2>
            </div>
          </div>

          <div className="workflow">

            <div className="workflow-step">
              <span>01</span>
              <strong>Market Data</strong>
              <p>
                Historical and current Indian market
                information.
              </p>
            </div>

            <div className="workflow-line" />

            <div className="workflow-step">
              <span>02</span>
              <strong>Analysis</strong>
              <p>
                Technical indicators, trends and
                financial metrics.
              </p>
            </div>

            <div className="workflow-line" />

            <div className="workflow-step">
              <span>03</span>
              <strong>Context</strong>
              <p>
                Risk, market conditions, sectors and
                company information.
              </p>
            </div>

            <div className="workflow-line" />

            <div className="workflow-step workflow-final">
              <span>04</span>
              <strong>AlphaVision AI</strong>
              <p>
                Research insights built from the
                underlying evidence.
              </p>
            </div>

          </div>
        </section>

        {/* CTA */}
        <section className="landing-cta">

          <span className="section-kicker">
            START RESEARCHING
          </span>

          <h2>
            Your next market insight
            <br />
            starts here.
          </h2>

          <p>
            Explore Indian markets with one intelligent
            research workspace.
          </p>

          <Link
            to="/app"
            className="hero-primary"
          >
            Enter AlphaVision
            <span>→</span>
          </Link>

        </section>

      </main>

      {/* Footer */}
      <footer className="landing-footer">

        <div className="landing-brand">
          <span className="brand-symbol">A</span>

          <span>
            <strong>AlphaVision</strong>
            <small>AI</small>
          </span>
        </div>

        <span>
          Indian Market Intelligence Platform
        </span>

        <span>
          © 2026 AlphaVision AI
        </span>

      </footer>

    </div>
  );
}

export default LandingPage;