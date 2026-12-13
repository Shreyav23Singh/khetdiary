import { rupees } from '../services/api'

// the big card at the top: this season's profit or loss, then three small numbers
function SeasonHero({ t, summary }) {
  const empty = !summary || (summary.investment <= 0 && summary.sales <= 0)
  if (empty) {
    return (
      <section className="season-hero">
        <p className="eyebrow">{t.heroEyebrowEmpty}</p>
        <strong className="hero-empty">{t.heroEmpty}</strong>
      </section>
    )
  }
  const gain = summary.profit >= 0 // true: profit, false: loss
  return (
    <section className="season-hero">
      <p className="eyebrow">{gain ? t.heroProfit : t.heroLoss}</p>
      <div className="hero-row">
        <strong className="hero-number">{rupees(Math.abs(summary.profit))}</strong>
        {summary.sales > 0 && (
          <span className={gain ? 'pill-up' : 'pill-down'}>
            {gain ? '▲' : '▼'} {Math.abs(summary.profitPercent)}%
          </span>
        )}
      </div>
      <div className="chips3">
        <div><span>💰 {t.heroSales}</span><strong>{rupees(summary.sales)}</strong></div>
        <div><span>💸 {t.heroSpent}</span><strong>{rupees(summary.investment)}</strong></div>
        <div><span>🤝 {t.heroDue}</span><strong>{rupees(summary.dues)}</strong></div>
      </div>
      {summary.budget > 0 && (
        <div className="hero-row2"><span>{summary.budgetLeft < 0 ? '⚠️' : '👛'} {summary.budgetLeft < 0 ? t.heroBudgetOver : t.heroBudgetLeft}</span><strong>{rupees(Math.abs(summary.budgetLeft))}</strong></div>
      )}
    </section>
  )
}

export default SeasonHero
