import type { StockAnalysis } from "../../types/analysis";
import { getIndicatorExplanations } from "../../utils/technicalExplanations";

interface TechnicalAnalysisProps {
  analysis: StockAnalysis;
}

function TechnicalAnalysis({ analysis }: TechnicalAnalysisProps) {
  const explanations = getIndicatorExplanations(analysis);

  return (
    <section className="explainability-section" style={{ marginTop: "32px" }}>
      <div className="section-heading-row">
        <div>
          <span className="section-label">TECHNICAL EVIDENCE & CONTEXT</span>
          <h2>Indicator Breakdown & Interpretations</h2>
          <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#64748b" }}>
            Understand what each technical metric indicates about momentum, trend support, and price variance.
          </p>
        </div>

        <span className="indicator-count">{explanations.length} Indicators Analyzed</span>
      </div>

      <div className="explain-grid">
        {explanations.map((item) => (
          <article key={item.name} className="explain-card">
            <div className="explain-card-top">
              <span className="explain-card-title">{item.name}</span>
              <span className={`explain-badge ${item.statusType}`}>
                {item.statusLabel}
              </span>
            </div>

            <div className="explain-value">{item.valueDisplay}</div>

            <p className="explain-body">{item.explanation}</p>

            <div className="explain-why">
              <strong>Context: </strong>
              {item.whyItMatters}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default TechnicalAnalysis;