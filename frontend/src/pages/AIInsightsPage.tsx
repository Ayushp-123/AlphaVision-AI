import { useState, useEffect, useCallback } from "react";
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
  { symbol: "RELIANCE.NS", label: "Reliance" },
  { symbol: "TCS.NS", label: "TCS" },
  { symbol: "HDFCBANK.NS", label: "HDFC Bank" },
  { symbol: "INFY.NS", label: "Infosys" },
  { symbol: "TATAMOTORS.NS", label: "Tata Motors" },
  { symbol: "SBIN.NS", label: "SBI" },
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
        ...prev.filter((item) => item.query !== (trimmed || `Deep Dive: ${ticker}`)).slice(0, 8),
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

  // Check URL query params on mount (e.g. /app/ai?ticker=RELIANCE.NS or ?q=...)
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
    const queryStr = `Provide comprehensive AI technical & fundamental synthesis for ${ticker}`;
    setQuestion(queryStr);
    setSearchParams({ ticker });
    void runAnalysis(queryStr, ticker);
  }

  function openStockInDashboard(sym?: string | null) {
    if (!sym) return;
    navigate(`/app?symbol=${encodeURIComponent(sym)}`);
  }

  const getSentimentClass = (sentiment?: string) => {
    switch (sentiment) {
      case "Bullish":
        return "positive";
      case "Cautiously Optimistic":
        return "positive-mild";
      case "Bearish":
        return "negative";
      default:
        return "neutral";
    }
  };

  return (
    <main className="app-page">
      {/* 1. Page Header */}
      <div className="page-header">
        <div>
          <span className="section-label">ALPHAVISION REASONING ENGINE</span>
          <h1>AI Market Intelligence</h1>
          <p>
            Evidence-based synthesis for Indian equities. Ask questions about stock setups, technical momentum,
            moving average dynamics, and market trends.
          </p>
        </div>

        <div className="ai-page-badge">
          <span>✦</span>
          MULTI-FACTOR REASONING
        </div>
      </div>

      {/* 2. Research Input & Quick Pickers */}
      <section className="ai-research-card">
        <div className="ai-research-heading">
          <div className="ai-research-icon">✦</div>
          <div>
            <span className="section-label">MARKET RESEARCH WORKSTATION</span>
            <h2>What would you like to investigate?</h2>
            <p>Type any Indian equity question or select a quick topic below.</p>
          </div>
        </div>

        {/* Popular Tickers Bar */}
        <div className="ai-quick-tickers">
          <span className="ai-quick-label">Quick Stock Deep Dive:</span>
          {POPULAR_RESEARCH_TICKERS.map((item) => (
            <button
              key={item.symbol}
              type="button"
              className={`stock-chip ${activeTicker === item.symbol ? "active" : ""}`}
              onClick={() => handleSelectTickerChip(item.symbol)}
              disabled={loading}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form onSubmit={handleFormSubmit} className="ai-question-row">
          <textarea
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleFormSubmit();
              }
            }}
            placeholder="Ask anything (e.g. Why is Reliance bullish? Analyze TCS MACD crossover. Explain RSI 14...)"
            rows={3}
            disabled={loading}
          />

          <button
            type="submit"
            className="ai-submit-button"
            disabled={!question.trim() || loading}
          >
            {loading ? (
              <span>Synthesizing...</span>
            ) : (
              <>
                Synthesize
                <span>→</span>
              </>
            )}
          </button>
        </form>

        {/* Suggested Prompt Chips */}
        <div className="ai-suggestions">
          <span>Curated Questions:</span>
          {suggestedPrompts.slice(0, 4).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handleSelectPrompt(p.prompt, p.ticker)}
              disabled={loading}
            >
              {p.label}
            </button>
          ))}
        </div>
      </section>

      {/* 3. Error Alert */}
      {error && (
        <section className="error-card" style={{ marginBottom: "24px" }}>
          <strong>Research Engine Notice</strong>
          <p>{error}</p>
        </section>
      )}

      {/* 4. Loading State */}
      {loading && (
        <section className="loading-card" style={{ marginBottom: "24px" }}>
          <div className="loader" />
          <div>
            <strong>Analyzing Market Evidence...</strong>
            <p>Querying real-time NSE price action, computing multi-timeframe indicators, and synthesizing reasoning.</p>
          </div>
        </section>
      )}

      {/* 5. Rich AI Research Report */}
      {report && !loading && (
        <div className="ai-report-container">
          {/* Executive Thesis Card */}
          <section className="ai-thesis-card">
            <div className="ai-thesis-topbar">
              <div className="ai-thesis-tags">
                <span className={`ai-sentiment-badge ${getSentimentClass(report.sentiment)}`}>
                  ● {report.sentiment.toUpperCase()} OUTLOOK
                </span>
                <span className="ai-category-tag">
                  {report.category.replace(/_/g, " ").toUpperCase()}
                </span>
              </div>

              <div className="ai-confidence-box">
                <span>REASONING CONVERGENCE</span>
                <strong>{report.confidenceScore}%</strong>
              </div>
            </div>

            <div className="ai-thesis-content">
              {report.companyName && (
                <div className="ai-report-company">
                  <h2>{report.companyName}</h2>
                  {report.symbol && <span className="ai-ticker-pill">{report.symbol}</span>}
                </div>
              )}
              <p className="ai-executive-thesis">{report.executiveThesis}</p>
            </div>

            {report.symbol && !report.symbol.startsWith("^") && (
              <div className="ai-thesis-action-row">
                <button
                  type="button"
                  className="ai-view-chart-btn"
                  onClick={() => openStockInDashboard(report.symbol)}
                >
                  View Full Interactive Chart in Dashboard →
                </button>
              </div>
            )}
          </section>

          {/* Technical Metric Snapshot (if available) */}
          {report.technicalSummary && (
            <section className="ai-metrics-snapshot">
              <div className="ai-metric-item">
                <span>LATEST CLOSE</span>
                <strong>₹{report.technicalSummary.close.toFixed(2)}</strong>
                <small className={report.technicalSummary.change >= 0 ? "positive-text" : "negative-text"}>
                  {report.technicalSummary.change >= 0 ? "+" : ""}
                  {report.technicalSummary.change_percent.toFixed(2)}%
                </small>
              </div>
              <div className="ai-metric-item">
                <span>RSI 14 (MOMENTUM)</span>
                <strong>{report.technicalSummary.rsi_14.toFixed(1)}</strong>
                <small>{report.technicalSummary.rsi_14 >= 50 ? "Bullish Zone" : "Bearish Zone"}</small>
              </div>
              <div className="ai-metric-item">
                <span>MACD SPREAD</span>
                <strong>{report.technicalSummary.macd.toFixed(2)}</strong>
                <small>Sig: {report.technicalSummary.macd_signal.toFixed(2)}</small>
              </div>
              <div className="ai-metric-item">
                <span>20-DAY SMA</span>
                <strong>₹{report.technicalSummary.sma_20.toFixed(2)}</strong>
                <small>{report.technicalSummary.close >= report.technicalSummary.sma_20 ? "Above Support" : "Below SMA"}</small>
              </div>
              <div className="ai-metric-item">
                <span>50-DAY SMA</span>
                <strong>₹{report.technicalSummary.sma_50.toFixed(2)}</strong>
                <small>{report.technicalSummary.close >= report.technicalSummary.sma_50 ? "Intermediate Bullish" : "Intermediate Caution"}</small>
              </div>
              <div className="ai-metric-item">
                <span>20D VOLATILITY</span>
                <strong>{(report.technicalSummary.volatility_20 * 100).toFixed(1)}%</strong>
                <small>Annualized</small>
              </div>
            </section>
          )}

          {/* Key Drivers Grid */}
          <section className="ai-section-block">
            <div className="section-heading-row">
              <div>
                <span className="section-label">EVIDENCE SYNTHESIS</span>
                <h2>Key Drivers & Technical Catalysts</h2>
              </div>
            </div>

            <div className="ai-drivers-grid">
              {report.keyDrivers.map((driver, idx) => (
                <article key={idx} className="ai-driver-card">
                  <div className="ai-driver-header">
                    <span className={`ai-driver-chip ${driver.impact}`}>
                      {driver.impact.toUpperCase()}
                    </span>
                    <h3>{driver.title}</h3>
                  </div>
                  <p>{driver.description}</p>
                </article>
              ))}
            </div>
          </section>

          {/* Scenario Analysis: Bull vs Bear */}
          <section className="ai-section-block">
            <div className="section-heading-row">
              <div>
                <span className="section-label">FORWARD SCENARIOS</span>
                <h2>Scenario Planning & Key Inflection Levels</h2>
              </div>
            </div>

            <div className="ai-scenario-grid">
              <article className="ai-scenario-card bull">
                <div className="ai-scenario-header">
                  <span className="scenario-icon">↗</span>
                  <div>
                    <span className="scenario-badge bull">BULLISH SCENARIO</span>
                    <h3>{report.bullScenario.title}</h3>
                  </div>
                </div>
                <div className="scenario-detail-row">
                  <strong>Trigger Condition:</strong>
                  <span>{report.bullScenario.triggerCondition}</span>
                </div>
                <div className="scenario-detail-row">
                  <strong>Target Area:</strong>
                  <span className="positive-text">{report.bullScenario.targetArea}</span>
                </div>
                <div className="scenario-probability">
                  Probability: <strong>{report.bullScenario.probability}</strong>
                </div>
              </article>

              <article className="ai-scenario-card bear">
                <div className="ai-scenario-header">
                  <span className="scenario-icon">↘</span>
                  <div>
                    <span className="scenario-badge bear">BEARISH SCENARIO</span>
                    <h3>{report.bearScenario.title}</h3>
                  </div>
                </div>
                <div className="scenario-detail-row">
                  <strong>Trigger Condition:</strong>
                  <span>{report.bearScenario.triggerCondition}</span>
                </div>
                <div className="scenario-detail-row">
                  <strong>Support Area:</strong>
                  <span className="negative-text">{report.bearScenario.targetArea}</span>
                </div>
                <div className="scenario-probability">
                  Probability: <strong>{report.bearScenario.probability}</strong>
                </div>
              </article>
            </div>
          </section>

          {/* Detailed Narrative & Risk Factors */}
          <div className="ai-detail-split-grid">
            <section className="ai-detailed-narrative">
              <div className="section-heading-row">
                <div>
                  <span className="section-label">IN-DEPTH NARRATIVE</span>
                  <h2>Technical Breakdown & Market Context</h2>
                </div>
              </div>
              <div className="ai-narrative-text">
                {report.detailedAnalysis.split("\n\n").map((para, i) => (
                  <p key={i}>{para.replace(/^###\s+/g, "")}</p>
                ))}
              </div>
            </section>

            <section className="ai-risk-panel">
              <div className="section-heading-row">
                <div>
                  <span className="section-label">RISK ASSESSMENT</span>
                  <h2>Key Risk Factors</h2>
                </div>
              </div>
              <ul className="ai-risk-list">
                {report.riskFactors.map((risk, i) => (
                  <li key={i}>
                    <span className="risk-dot">⚠️</span>
                    <p>{risk}</p>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Suggested Follow-up Questions */}
          {report.suggestedFollowUps && report.suggestedFollowUps.length > 0 && (
            <section className="ai-followups-card">
              <div className="ai-followups-title">
                <span>✦</span>
                <strong>Explore Follow-up Questions:</strong>
              </div>
              <div className="ai-followup-chips">
                {report.suggestedFollowUps.map((fu, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="ai-followup-btn"
                    onClick={() => handleSelectPrompt(fu, report.symbol)}
                  >
                    {fu} →
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* 6. Session History Drawer / Bar */}
      {history.length > 1 && (
        <section className="ai-history-section">
          <span className="section-label">RECENT INQUIRIES IN THIS SESSION</span>
          <div className="ai-history-chips">
            {history.map((item) => (
              <button
                key={item.id}
                type="button"
                className="ai-history-chip"
                onClick={() => handleSelectPrompt(item.query)}
              >
                <span className="history-time">{item.timestamp}</span>
                <span className="history-text">{item.query}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 7. Educational Disclaimer */}
      <section className="ai-disclaimer" style={{ marginTop: "32px" }}>
        <strong>Research tool, not financial advice.</strong>
        <p>
          AlphaVision AI is designed to help users research and synthesize market data and mathematical technical indicators.
          Its output should not be treated as a guarantee of future performance or a substitute for independent financial advice.
        </p>
      </section>
    </main>
  );
}

export default AIInsightsPage;