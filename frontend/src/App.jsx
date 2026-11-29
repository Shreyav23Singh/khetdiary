import { useEffect, useState } from 'react'
import ConfirmCard from './components/ConfirmCard'
import CropTotals from './components/CropTotals'
import ExpenseList from './components/ExpenseList'
import MicButton from './components/MicButton'
import { speak, useSpeech } from './hooks/useSpeech'
import { getExpenses, getTotals, parseText, rupees, saveExpense } from './services/api'
import './App.css'

// a sentence with these words is a question, not a new expense
const QUESTION = /kitna|kitni|kitne|how much|कितना|कितनी|कितने/i

function App() {
  // state: when these values change, React redraws the screen
  const [text, setText] = useState('') // what is typed
  const [draft, setDraft] = useState(null) // parser's answer, waiting for confirm
  const [totals, setTotals] = useState([])
  const [expenses, setExpenses] = useState([])
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [language, setLanguage] = useState('hi-IN')
  const [answer, setAnswer] = useState(null) // reply to a question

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

  // answers "Tamatar mein kitna kharcha hua?"
  async function answerQuestion(crop) {
    const latest = await getTotals()
    // one crop if it was named, otherwise add up all crops
    const rows = crop
      ? latest.filter((item) => item.crop.toLowerCase() === crop.toLowerCase())
      : latest
    const total = rows.reduce((sum, item) => sum + item.total, 0)
    setAnswer({ title: crop ?? 'Sabhi faslein', total })
    const reply = language === 'hi-IN'
      ? `${crop ?? 'सभी फसलों'} पर कुल खर्चा ${total} रुपये`
      : `Total spent on ${crop ?? 'all crops'} is ${total} rupees`
    speak(reply, language)
  }

  // step 1: used by both voice and typing
  async function handleSentence(sentence) {
    setText(sentence)
    setMessage('')
    setAnswer(null)
    try {
      const result = await parseText(sentence)
      if (QUESTION.test(sentence) && result.amount === null) {
        await answerQuestion(result.crop)
        setText('')
      } else {
        setDraft(result)
      }
    } catch {
      setMessage('Samajh nahi paaye. Phir koshish karein.')
    }
  }

  const voice = useSpeech(handleSentence) // microphone

  function submitTyped(event) {
    event.preventDefault()
    if (text.trim() !== '') handleSentence(text.trim())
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

        {answer && (
          <section className="answer" role="status">
            <span>{answer.title} par kul kharcha</span>
            <strong>{rupees(answer.total)}</strong>
          </section>
        )}

        {/* show the confirm card if we have a draft, otherwise mic and typing box */}
        {draft ? (
          <ConfirmCard draft={draft} saving={saving} onSave={save}
            onCancel={() => setDraft(null)} />
        ) : (
          <>
            <MicButton voice={voice} language={language} onLanguage={setLanguage} />
            <form className="card" onSubmit={submitTyped}>
              <label>
                Ya type karein
                <textarea rows="2" value={text} onChange={(e) => setText(e.target.value)}
                  placeholder="Tamatar mein 3 mazdoor, 500 rupaye har ek" />
              </label>
              <button className="primary">Aage</button>
            </form>
          </>
        )}

        <CropTotals totals={totals} />
        <ExpenseList expenses={expenses} />
      </main>
    </>
  )
}

export default App