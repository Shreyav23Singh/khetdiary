import { useEffect, useState } from 'react'
import ConfirmCard from './components/ConfirmCard'
import CropTotals from './components/CropTotals'
import ExpenseList from './components/ExpenseList'
import { getExpenses, getTotals, parseText, saveExpense } from './services/api'
import './App.css'

function App() {
  // state: when these values change, React redraws the screen
  const [text, setText] = useState('') // what is typed
  const [draft, setDraft] = useState(null) // parser's answer, waiting for confirm
  const [totals, setTotals] = useState([])
  const [expenses, setExpenses] = useState([])
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  // gets saved data from the backend
  function loadData() {
    Promise.all([getTotals(), getExpenses()])
      .then(([newTotals, newExpenses]) => {
        setTotals(newTotals)
        setExpenses(newExpenses)
      })
      .catch(() => setMessage('Server se connect nahi ho paaya.'))
  }

  useEffect(() => {
    loadData() // run once when the page opens
  }, [])

  // step 1: send the sentence to the parser
  async function understand(event) {
    event.preventDefault()
    if (text.trim() === '') return
    setMessage('')
    try {
      setDraft(await parseText(text))
    } catch {
      setMessage('Samajh nahi paaye. Phir koshish karein.')
    }
  }

  // step 2: save after the user confirms
  async function save(expense) {
    setSaving(true) // stops double saving
    try {
      await saveExpense(expense)
      setDraft(null)
      setText('')
      setMessage('Kharcha save ho gaya ✓')
      loadData() // refresh totals
    } catch {
      setMessage('Save nahi hua. Phir koshish karein.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <header>
        <h1>KhetDiary</h1>
        <p>Kharcha boliye, fasal ki laagat jaaniye</p>
      </header>
      <main>
        {message && <p className="message" role="status">{message}</p>}

        {/* show the confirm card if we have a draft, otherwise the input box */}
        {draft ? (
          <ConfirmCard draft={draft} saving={saving} onSave={save}
            onCancel={() => setDraft(null)} />
        ) : (
          <form className="card" onSubmit={understand}>
            <label>
              Apna kharcha likhein
              <textarea rows="3" value={text} onChange={(e) => setText(e.target.value)}
                placeholder="Tamatar mein 3 mazdoor, 500 rupaye har ek" />
            </label>
            <button className="primary">Aage</button>
          </form>
        )}

        <CropTotals totals={totals} />
        <ExpenseList expenses={expenses} />
      </main>
    </>
  )
}

export default App