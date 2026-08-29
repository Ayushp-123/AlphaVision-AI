import type { StockAnalysis } from "../../types/analysis";
import { getGroupedIndicators, type IndicatorItem } from "../../utils/technicalExplanations";

interface TechnicalAnalysisProps {
  analysis: StockAnalysis;
}

function IndicatorCard({ item }: { item: IndicatorItem }) {
  return (
    <div className="indicator-row-card">
      <div className="indicator-row-header">
        <span className="indicator-row-name">{item.name}</span>
        <span className={`status-pill ${item.sentiment}`}>{item.meaning}</span>
      </div>
      <div className="indicator-row-value">{item.valueDisplay}</div>
      <p className="indicator-row-desc">{item.whyItMatters}</p>
    </div>
  );
}

function TechnicalAnalysis({ analysis }: TechnicalAnalysisProps) {
  const { momentum, trend, risk } = getGroupedIndicators(analysis);

  return (
    <section className="technical-grouped-section">
      <div className="section-title-wrap">
        <h2>Technical Signals & Indicators</h2>
        <p>Grouped evaluation of momentum velocity, trend alignment, and risk metrics.</p>
      </div>

      <div className="technical-groups-grid">
        {/* Momentum Group */}
        <div className="indicator-group-panel">
          <div className="group-header">
            <h3>Momentum</h3>
            <span className="group-count">{momentum.length} metrics</span>
          </div>
          <div className="group-cards-list">
            {momentum.map((item) => (
              <IndicatorCard key={item.name} item={item} />
            ))}
          </div>
        </div>

        {/* Trend Group */}
        <div className="indicator-group-panel">
          <div className="group-header">
            <h3>Trend & Averages</h3>
            <span className="group-count">{trend.length} metrics</span>
          </div>
          <div className="group-cards-list">
            {trend.map((item) => (
              <IndicatorCard key={item.name} item={item} />
            ))}
          </div>
        </div>

        {/* Risk & Return Group */}
        <div className="indicator-group-panel">
          <div className="group-header">
            <h3>Volatility & Return</h3>
            <span className="group-count">{risk.length} metrics</span>
          </div>
          <div className="group-cards-list">
            {risk.map((item) => (
              <IndicatorCard key={item.name} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default TechnicalAnalysis;