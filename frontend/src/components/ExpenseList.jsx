import { rupees } from '../services/api'

// the five latest expenses
function ExpenseList({ t, expenses }) {
  if (expenses.length === 0) return null // show nothing when empty

  return (
    <section className="card">
      <h2>{t.recent}</h2>
      {expenses.slice(0, 5).map((expense) => (
        <div className="line" key={expense.id}>
          <div>
            <strong>{expense.crop}</strong>
            <div className="muted">
              {expense.category} · {expense.expenseDate}
            </div>
            {/* shown only when an advance was paid */}
            {expense.advance > 0 && (
              <div className="muted">
                {t.advanceLine(rupees(expense.advance),
                  rupees(Math.max(expense.amount - expense.advance, 0)))}
              </div>
            )}
          </div>
          <strong>{rupees(expense.amount)}</strong>
        </div>
      ))}
    </section>
  )
}

export default ExpenseList
