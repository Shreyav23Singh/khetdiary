// All calls to the Spring Boot backend are kept in this file

// sends a request and returns the JSON answer
async function request(url, body) {
  // with a body we send a POST, without it a normal GET
  const options = body && {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body), // object -> JSON text
  }
  const response = await fetch(url, options) // wait for the backend
  if (!response.ok) throw new Error('Request failed')
  return response.json() // JSON text -> object
}

export const parseText = (text) => request('/api/parse', { text })
export const saveExpense = (expense) => request('/api/expenses', expense)
export const getExpenses = () => request('/api/expenses')
export const getTotals = () => request('/api/totals')
// removes one saved expense
export async function deleteExpense(id) {
  const response = await fetch(`/api/expenses/${id}`, { method: 'DELETE' })
  if (!response.ok) throw new Error('Delete failed')
}
export const getBudget = () => request('/api/budget')
export const saveBudget = (amount) => request('/api/budget', { amount })

// 1500 -> ₹1,500 (Indian style)
export const rupees = (value) => '₹' + Number(value).toLocaleString('en-IN')