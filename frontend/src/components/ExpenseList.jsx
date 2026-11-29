import { rupees } from '../services/api'

// the five latest expenses
function ExpenseList({ expenses }) {
  if (expenses.length === 0) return null // show nothing when empty

  return (
    <section className="card">
      <h2>Haal ke kharche</h2>
      {expenses.slice(0, 5).map((expense) => (
        <div className="line" key={expense.id}>
          <div>
            <strong>{expense.crop}</strong>
            <div className="muted">
              {expense.category} · {expense.expenseDate}
            </div>
          </div>
          <strong>{rupees(expense.amount)}</strong>
        </div>
      ))}
    </section>
  )
}

export default ExpenseList