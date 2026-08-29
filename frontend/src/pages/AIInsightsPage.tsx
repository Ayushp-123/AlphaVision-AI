import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  queryAIResearch,
  getSuggestedPrompts,
  getQuickStockAIAnalysis,
} from "../services/aiService";
import type {
  AIResearchReport,
  SuggestedPromptItem,
} from "../types/ai";

const POPULAR_RESEARCH_TICKERS = [
  "RELIANCE.NS",
  "TCS.NS",
  "HDFCBANK.NS",
  "INFY.NS",
  "TATAMOTORS.NS",
  "HAL.NS",
];

function AIInsightsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [question, setQuestion] = useState(() => searchParams.get("q") || "");
  const [activeTicker, setActiveTicker] = useState<string>(
    () => searchParams.get("ticker") || "",
  );
  const [suggestedPrompts, setSuggestedPrompts] = useState<SuggestedPromptItem[]>([]);
  const [report, setReport] = useState<AIResearchReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [history, setHistory] = useState<Array<{ id: string; query: string; timestamp: string }>>([]);

  // Fetch suggested prompts on mount
  useEffect(() => {
    let isSubscribed = true;
    async function loadPrompts() {
      try {
        const data = await getSuggestedPrompts();
        if (isSubscribed) {
          setSuggestedPrompts(data.prompts || []);
        }
      } catch (err) {
        console.error("Failed to load suggested prompts:", err);
      }
    }
    void loadPrompts();
    return () => {
      isSubscribed = false;
    };
  }, []);

  const runAnalysis = useCallback(async (queryText: string, ticker?: string) => {
    const trimmed = queryText.trim();
    if (!trimmed && !ticker) return;

    setLoading(true);
    setError("");

    try {
      let result: AIResearchReport;
      if (trimmed) {
        result = await queryAIResearch(trimmed, ticker);
      } else if (ticker) {
        result = await getQuickStockAIAnalysis(ticker);
      } else {
        return;
      }

      setReport(result);
      if (result.symbol) {
        setActiveTicker(result.symbol);
      }

      // Add to session history
      setHistory((prev) => [
        {
          id: Date.now().toString(),
          query: trimmed || `Deep Dive: ${ticker}`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
        ...prev.filter((item) => item.query !== (trimmed || `Deep Dive: ${ticker}`)).slice(0, 5),
      ]);
    } catch (err: unknown) {
      console.error("AI research error:", err);
      setError(
        err instanceof Error ? err.message : "Failed to generate AI research report. Ensure backend is running.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Check URL query params on mount
  useEffect(() => {
    let isSubscribed = true;
    const urlTicker = searchParams.get("ticker");
    const urlQuery = searchParams.get("q");

    async function performAnalysis() {
      if (!isSubscribed) return;
      if (urlTicker) {
        await runAnalysis(
          `Analyze ${urlTicker} technical momentum, key moving averages, and risk factors`,
          urlTicker,
        );
      } else if (urlQuery) {
        await runAnalysis(urlQuery);
      } else {
        await runAnalysis(
          "Why is Reliance showing positive momentum and what is its technical setup?",
          "RELIANCE.NS",
        );
      }
    }

    void performAnalysis();

    return () => {
      isSubscribed = false;
    };
  }, [searchParams, runAnalysis]);

  function handleFormSubmit(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!question.trim()) return;
    setSearchParams({ q: question.trim() });
    void runAnalysis(question.trim(), activeTicker || undefined);
  }

  function handleSelectPrompt(promptText: string, ticker?: string | null) {
    setQuestion(promptText);
    if (ticker) setActiveTicker(ticker);
    void runAnalysis(promptText, ticker || undefined);
  }

  function handleSelectTickerChip(ticker: string) {
    setActiveTicker(ticker);
    const queryStr = `Analyze ${ticker} technical momentum, key moving averages, and risk factors`;
    setQuestion(queryStr);
    setSearchParams({ ticker });
    void runAnalysis(queryStr, ticker);
  }

  function openStockInDashboard(sym?: string | null) {
    if (!sym) return;
    navigate(`/app/stocks?symbol=${encodeURIComponent(sym)}`);
  }

  return (
    <main className="app-page">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>AI Research Intelligence</h1>
          <p>
            Multi-factor synthesis of price momentum, moving averages, and risk scenarios for Indian equities.
          </p>
        </div>
      </div>

      {/* Query Search Form & Quick Chips */}
      <section className="ai-search-panel">
        <form className="ai-query-form" onSubmit={handleFormSubmit}>
          <input
            type="text"
            className="ai-query-input"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask AI a research question (e.g. 'Analyze TCS moving averages and momentum')..."
            disabled={loading}
          />
          <button
            type="submit"
            className="primary-button-sm"
            disabled={loading || !question.trim()}
          >
            {loading ? "Synthesizing..." : "✦ Run Analysis"}
          </button>
        </form>

        {/* Quick Ticker Chips */}
        <div className="ai-chips-row">
          <span className="chips-label">Stock Deep Dives:</span>
          {POPULAR_RESEARCH_TICKERS.map((sym) => (
            <button
              key={sym}
              type="button"
              className={`stock-chip ${activeTicker === sym ? "active" : ""}`}
              onClick={() => handleSelectTickerChip(sym)}
              disabled={loading}
            >
              {sym.replace(".NS", "")}
            </button>
          ))}
        </div>

        {/* Suggested Prompts */}
        {suggestedPrompts.length > 0 && (
          <div className="ai-suggested-prompts-row">
            <span className="chips-label">Suggested:</span>
            {suggestedPrompts.slice(0, 3).map((item, idx) => (
              <button
                key={idx}
                type="button"
                className="prompt-chip"
                onClick={() => handleSelectPrompt(item.prompt, item.ticker)}
                disabled={loading}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Error Alert */}
      {error && (
        <div className="error-card" style={{ marginBottom: "20px" }}>
          <strong>Research Notice</strong>
          <p>{error}</p>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="loading-card" style={{ marginBottom: "20px" }}>
          <p>Synthesizing real-time market data, technical indicators, and forward scenarios...</p>
        </div>
      )}

      {/* Research Report Output */}
      {report && !loading && (
        <div className="ai-report-panel">
          {/* Executive Thesis */}
          <section className="ai-thesis-card">
            <div className="thesis-header-row">
              <div>
                <h2>{report.companyName || report.symbol || "Executive Research Thesis"}</h2>
                {report.symbol && <span className="thesis-ticker-badge">{report.symbol}</span>}
              </div>
              <div className="thesis-meta-pill">
                Sentiment: <strong>{report.sentiment}</strong> ({report.confidenceScore}% Convergence)
              </div>
            </div>

            <p className="thesis-body-text">{report.executiveThesis}</p>

            {report.symbol && !report.symbol.startsWith("^") && (
              <div style={{ marginTop: "14px" }}>
                <button
                  type="button"
                  className="secondary-button-sm"
                  onClick={() => openStockInDashboard(report.symbol)}
                >
                  Open Interactive Chart →
                </button>
              </div>
            )}
          </section>

          {/* Technical Metric Snapshot */}
          {report.technicalSummary && (
            <section className="ai-metrics-row">
              <div className="ai-metric-cell">
                <span>Latest Close</span>
                <strong>₹{report.technicalSummary.close.toFixed(2)}</strong>
              </div>
              <div className="ai-metric-cell">
                <span>RSI 14</span>
                <strong>{report.technicalSummary.rsi_14.toFixed(1)}</strong>
              </div>
              <div className="ai-metric-cell">
                <span>MACD</span>
                <strong>{report.technicalSummary.macd.toFixed(2)}</strong>
              </div>
              <div className="ai-metric-cell">
                <span>20-Day SMA</span>
                <strong>₹{report.technicalSummary.sma_20.toFixed(2)}</strong>
              </div>
              <div className="ai-metric-cell">
                <span>50-Day SMA</span>
                <strong>₹{report.technicalSummary.sma_50.toFixed(2)}</strong>
              </div>
              <div className="ai-metric-cell">
                <span>20D Volatility</span>
                <strong>{(report.technicalSummary.volatility_20 * 100).toFixed(1)}%</strong>
              </div>
            </section>
          )}

          {/* Key Drivers */}
          <section className="ai-sub-section">
            <h2>Key Drivers & Catalysts</h2>
            <div className="ai-drivers-grid">
              {report.keyDrivers.map((driver, idx) => (
                <div key={idx} className="ai-driver-card">
                  <div className="driver-top">
                    <span className={`status-pill ${driver.impact}`}>{driver.impact.toUpperCase()}</span>
                    <strong>{driver.title}</strong>
                  </div>
                  <p>{driver.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Scenarios: Bull vs Bear */}
          <section className="ai-sub-section">
            <h2>Forward Scenarios</h2>
            <div className="ai-scenarios-grid">
              <div className="scenario-card bull">
                <h3>Bull Scenario: {report.bullScenario.title}</h3>
                <div className="scenario-row">
                  <span>Trigger:</span>
                  <strong>{report.bullScenario.triggerCondition}</strong>
                </div>
                <div className="scenario-row">
                  <span>Target Area:</span>
                  <strong className="positive-text">{report.bullScenario.targetArea}</strong>
                </div>
                <div className="scenario-row">
                  <span>Probability:</span>
                  <span>{report.bullScenario.probability}</span>
                </div>
              </div>

              <div className="scenario-card bear">
                <h3>Bear Scenario: {report.bearScenario.title}</h3>
                <div className="scenario-row">
                  <span>Trigger:</span>
                  <strong>{report.bearScenario.triggerCondition}</strong>
                </div>
                <div className="scenario-row">
                  <span>Support Area:</span>
                  <strong className="negative-text">{report.bearScenario.targetArea}</strong>
                </div>
                <div className="scenario-row">
                  <span>Probability:</span>
                  <span>{report.bearScenario.probability}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Detailed Narrative & Risks */}
          <section className="ai-sub-section">
            <h2>Detailed Analysis & Risks</h2>
            <div className="ai-narrative-box">
              {report.detailedAnalysis.split("\n\n").map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            {report.riskFactors && report.riskFactors.length > 0 && (
              <div className="ai-risks-box">
                <strong>Key Risk Factors:</strong>
                <ul>
                  {report.riskFactors.map((risk, i) => (
                    <li key={i}>{risk}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Follow-up Prompts */}
          {report.suggestedFollowUps && report.suggestedFollowUps.length > 0 && (
            <section className="ai-sub-section">
              <h2>Suggested Follow-ups</h2>
              <div className="ai-followup-chips">
                {report.suggestedFollowUps.map((q, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="prompt-chip"
                    onClick={() => handleSelectPrompt(q, report.symbol)}
                  >
                    "{q}"
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* History */}
          {history.length > 1 && (
            <section className="ai-sub-section">
              <h2>Recent Queries</h2>
              <div className="ai-history-list">
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="history-row-item"
                    onClick={() => {
                      setQuestion(item.query);
                      void runAnalysis(item.query);
                    }}
                  >
                    <span>{item.query}</span>
                    <small>{item.timestamp}</small>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}

export default AIInsightsPage;