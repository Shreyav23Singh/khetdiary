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
export const getSummary = () => request('/api/summary')
export const getSales = () => request('/api/sales')
export const saveSale = (crop, amount) => request('/api/sales', { crop, amount })
// removes one saved sale
export async function deleteSale(id) {
  const response = await fetch(`/api/sales/${id}`, { method: 'DELETE' })
  if (!response.ok) throw new Error('Delete failed')
}
// saves the labourer's spoken answer: status is 'Yes' or 'No'
export async function saveConfirmation(id, status) {
  const response = await fetch(`/api/expenses/${id}/confirmation`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  })
  if (!response.ok) throw new Error('Could not save the answer')
  return response.json()
}

// 1500 -> ₹1,500 (Indian style)
export const rupees = (value) => '₹' + Number(value).toLocaleString('en-IN')