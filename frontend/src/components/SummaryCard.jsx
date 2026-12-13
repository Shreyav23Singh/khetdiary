import { useState } from 'react'
import { rupees } from '../services/api'
import { catIcon, cropIcon } from '../text'

// the season in numbers: investment, sales, profit or loss, dues, where the money went
function SummaryCard({ t, summary, sales, onDeleteSale }) {
  const [sureId, setSureId] = useState(null) // the sale waiting for "yes, delete"
  if (!summary || (summary.investment <= 0 && summary.sales <= 0)) return null // nothing to show yet

  const gain = summary.profit >= 0 // true: profit, false: loss
  const maxCategory = summary.byCategory[0]?.total || 1 // the biggest bar is full width

  return (
    <section className="card">
      <h2>{t.summaryTitle}</h2>

      <div className="line">
        <span>💸 {t.sumInvestment}</span>
        <strong>{rupees(summary.investment)}</strong>
      </div>
      <div className="line">
        <span>💰 {t.sumSales}</span>
        <strong>{rupees(summary.sales)}</strong>
      </div>

      {summary.sales > 0 ? (
        <div className="balance">
          <span>{gain ? '📈' : '📉'} {gain ? t.sumProfit : t.sumLoss}</span>
          <strong>
            {rupees(Math.abs(summary.profit))} ({gain ? '+' : '-'}{Math.abs(summary.profitPercent)}%)
          </strong>
        </div>
      ) : (
        <p className="muted">{t.sumNoSales}</p>
      )}

      {summary.budget > 0 && (
        <div className="line">
          <span>👛 {summary.budgetLeft < 0 ? t.budgetOverBy : t.sumBudgetLeft}</span>
          <strong className={summary.budgetLeft < 0 ? 'ask' : ''}>{rupees(Math.abs(summary.budgetLeft))}</strong>
        </div>
      )}
      {summary.dues > 0 && (
        <div className="line">
          <span>🤝 {t.sumDues}</span>
          <strong>{rupees(summary.dues)}</strong>
        </div>
      )}

      {summary.byCategory.length > 0 && <h2>{t.sumWhere}</h2>}
      {summary.byCategory.map((item) => (
        <div key={item.category}>
          <div className="line">
            <span>{catIcon(item.category)} {t.catName(item.category)}</span>
            <strong>{rupees(item.total)}</strong>
          </div>
          <div className="bar">
            <div style={{ width: `${(item.total / maxCategory) * 100}%` }} />
          </div>
        </div>
      ))}

      {sales.length > 0 && <h2>{t.sumSalesList}</h2>}
      {sales.slice(0, 3).map((sale) => (
        <div key={sale.id}>
          <div className="line">
            <div>
              <strong>{cropIcon(sale.crop)} {t.cropName(sale.crop)}</strong>
              <div className="muted">{sale.saleDate}</div>
            </div>
            <strong>{rupees(sale.amount)}</strong>
          </div>
          {sureId === sale.id ? (
            <div className="row">
              <button type="button" className="primary" onClick={() => { setSureId(null); onDeleteSale(sale) }}>
                {t.deleteYes}
              </button>
              <button type="button" className="secondary" onClick={() => setSureId(null)}>
                {t.deleteNo}
              </button>
            </div>
          ) : (
            <button type="button" className="secondary" onClick={() => setSureId(sale.id)}>
              {t.deleteButton}
            </button>
          )}
        </div>
      ))}
    </section>
  )
}

export default SummaryCard
