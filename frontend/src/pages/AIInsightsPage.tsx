import { useState } from "react";

function AIInsightsPage() {
  const [question, setQuestion] = useState("");

  const [submittedQuestion, setSubmittedQuestion] =
    useState("");

  function handleSubmit() {
    const trimmedQuestion =
      question.trim();

    if (!trimmedQuestion) {
      return;
    }

    setSubmittedQuestion(
      trimmedQuestion,
    );
  }

  return (
    <main className="app-page">

      <div className="page-header">

        <div>
          <span className="section-label">
            ALPHAVISION INTELLIGENCE
          </span>

          <h1>
            AI Insights
          </h1>

          <p>
            Ask questions about stocks and the
            Indian market. AlphaVision will use
            market data and analysis to build
            research-oriented answers.
          </p>
        </div>

        <div className="ai-page-badge">
          <span>
            ✦
          </span>

          AI RESEARCH
        </div>

      </div>

      {/* Research input */}
      <section className="ai-research-card">

        <div className="ai-research-heading">

          <div className="ai-research-icon">
            ✦
          </div>

          <div>
            <span className="section-label">
              MARKET RESEARCH
            </span>

            <h2>
              What do you want to understand?
            </h2>

            <p>
              Ask about a company, indicator,
              market trend or technical setup.
            </p>
          </div>

        </div>

        <div className="ai-question-row">

          <textarea
            value={question}
            onChange={(event) =>
              setQuestion(
                event.target.value,
              )
            }
            placeholder="Example: Why is Reliance showing positive momentum?"
            rows={4}
          />

          <button
            type="button"
            className="ai-submit-button"
            onClick={handleSubmit}
            disabled={
              !question.trim()
            }
          >
            Analyze
            <span>→</span>
          </button>

        </div>

        <div className="ai-suggestions">

          <span>
            Try asking:
          </span>

          <button
            type="button"
            onClick={() =>
              setQuestion(
                "Why is Reliance showing positive momentum?",
              )
            }
          >
            Why is Reliance bullish?
          </button>

          <button
            type="button"
            onClick={() =>
              setQuestion(
                "What does RSI 14 tell me about a stock?",
              )
            }
          >
            Explain RSI
          </button>

          <button
            type="button"
            onClick={() =>
              setQuestion(
                "How do SMA 20 and SMA 50 help identify trends?",
              )
            }
          >
            Explain moving averages
          </button>

        </div>

      </section>

      {/* Current request */}
      {submittedQuestion && (
        <section className="ai-response-card">

          <div className="ai-response-header">

            <div>
              <span className="section-label">
                YOUR QUESTION
              </span>

              <h2>
                {submittedQuestion}
              </h2>
            </div>

            <span className="ai-response-status">
              RESEARCH MODE
            </span>

          </div>

          <div className="ai-response-placeholder">

            <div className="ai-response-icon">
              ✦
            </div>

            <div>
              <h3>
                AI research engine is next
              </h3>

              <p>
                The interface is ready. Next
                we'll connect this page to
                AlphaVision's actual market-data
                context and AI analysis engine.
              </p>
            </div>

          </div>

        </section>
      )}

      {/* Research capabilities */}
      <section className="ai-capabilities">

        <div className="section-heading-row">

          <div>
            <span className="section-label">
              RESEARCH WORKSPACE
            </span>

            <h2>
              What AlphaVision will analyze
            </h2>
          </div>

        </div>

        <div className="ai-capability-grid">

          <article className="ai-capability-card">

            <div className="ai-capability-icon">
              📈
            </div>

            <h3>
              Technical Analysis
            </h3>

            <p>
              RSI, MACD, moving averages,
              volatility and price trends.
            </p>

          </article>

          <article className="ai-capability-card">

            <div className="ai-capability-icon">
              🏢
            </div>

            <h3>
              Company Research
            </h3>

            <p>
              Business information, financial
              health and company-level context.
            </p>

          </article>

          <article className="ai-capability-card">

            <div className="ai-capability-icon">
              📰
            </div>

            <h3>
              Market News
            </h3>

            <p>
              Relevant company and market events
              with sentiment analysis.
            </p>

          </article>

          <article className="ai-capability-card">

            <div className="ai-capability-icon">
              🛡
            </div>

            <h3>
              Risk Context
            </h3>

            <p>
              Volatility, trend strength and
              portfolio risk considerations.
            </p>

          </article>

        </div>

      </section>

      {/* Disclaimer */}
      <section className="ai-disclaimer">

        <strong>
          Research tool, not financial advice.
        </strong>

        <p>
          AlphaVision is designed to help users
          research and understand market data.
          Its analysis should not be treated as
          a guarantee of future performance or a
          substitute for independent financial
          advice.
        </p>

      </section>

    </main>
  );
}

export default AIInsightsPage;