import { rupees } from '../services/api'

// the five latest expenses, each with a delete button
function ExpenseList({ t, expenses, pendingId, onAskDelete, onCancelDelete, onDelete }) {
  if (expenses.length === 0) return null // show nothing when empty

  return (
    <section className="card">
      <h2>{t.recent}</h2>
      {expenses.slice(0, 5).map((expense) => (
        <div key={expense.id}>
          <div className="line">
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

          {/* first tap asks "sure?", second tap deletes */}
          {pendingId === expense.id ? (
            <div className="row">
              <button type="button" className="primary" onClick={() => onDelete(expense)}>
                {t.deleteYes}
              </button>
              <button type="button" className="secondary" onClick={onCancelDelete}>
                {t.deleteNo}
              </button>
            </div>
          ) : (
            <button type="button" className="secondary" onClick={() => onAskDelete(expense)}>
              {t.deleteButton}
            </button>
          )}
        </div>
      ))}
    </section>
  )
}

export default ExpenseList
