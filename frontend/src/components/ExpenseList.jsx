import { rupees } from '../services/api'
import { catIcon, cropIcon } from '../text'

// the five latest expenses, each with a delete button
function ExpenseList({ t, expenses, pendingId, labourId, onAskLabourer, onCancelLabourer,
  onAskDelete, onCancelDelete, onDelete }) {
  if (expenses.length === 0) return null // show nothing when empty

  return (
    <section className="card">
      <h2>{t.recent}</h2>
      {expenses.slice(0, 5).map((expense) => (
        <div key={expense.id}>
          <div className="line">
            <div>
              <strong>{cropIcon(expense.crop)} {t.cropName(expense.crop)}</strong>
              <div className="muted">
                {catIcon(expense.category)} {t.catName(expense.category)} · {expense.expenseDate}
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

          {/* the labourer's spoken answer, saved with the entry */}
          {expense.confirmation === 'Yes' && <p className="muted">{t.labourYesBadge}</p>}
          {expense.confirmation === 'No' && <p className="ask">{t.labourNoBadge}</p>}
          {expense.category === 'Labour' && (labourId === expense.id ? (
            <div className="row">
              <p className="muted">{t.labourListening}</p>
              <button type="button" className="secondary" onClick={onCancelLabourer}>
                {t.cancel}
              </button>
            </div>
          ) : (
            <button type="button" className="secondary" onClick={() => onAskLabourer(expense)}>
              {t.labourButton}
            </button>
          ))}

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
