import { rupees } from '../services/api'

// shows the season budget, how much is spent and how much is left
function BudgetCard({ t, budget }) {
  // no budget saved yet: show a hint on how to set it
  if (!budget || budget.budget <= 0) {
    return (
      <section className="card">
        <h2>{t.budgetTitle}</h2>
        <p className="muted">{t.budgetHint}</p>
      </section>
    )
  }
  // how much of the budget is used, never more than 100% for the bar
  const used = Math.min((budget.spent / budget.budget) * 100, 100)
  const over = budget.left < 0 // true when spent is more than the budget

  return (
    <section className="card">
      <h2>👛 {t.budgetTitle}</h2>
      <div className="line">
        <strong>{rupees(budget.budget)}</strong>
        <strong className={over ? 'ask' : ''}>
          {over ? `${t.budgetOverBy}: ${rupees(-budget.left)}` : `${t.budgetLeft}: ${rupees(budget.left)}`}
        </strong>
      </div>
      <div className="bar">
        <div style={{ width: `${used}%` }} />
      </div>
      <p className="muted">{t.budgetSpent}: {rupees(budget.spent)}</p>
    </section>
  )
}

export default BudgetCard
