import { useEffect, useState } from 'react'
import ConfirmCard from './components/ConfirmCard'
import CropTotals from './components/CropTotals'
import ExpenseList from './components/ExpenseList'
import HowTo from './components/HowTo'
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

  // step 1: used by voice, typing and example buttons
  async function handleSentence(sentence) {
    setText(sentence)
    setMessage('')
    setAnswer(null)
    setDraft(null) // close any old confirm card
    try {
      const result = await parseText(sentence)
      // a question has a question word AND no money amount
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
    event.preventDefault() // stop the page from reloading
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
        <div className="wrap head">
          <h1>KhetDiary</h1>
          <span className="badge">Voice-first · हिंदी + English</span>
        </div>
      </header>

      <main className="wrap">
        {message && <p className="message" role="status">{message}</p>}

        {/* top panel. phone: mic first. laptop: text left, mic right */}
        <div className="hero">
          {/* speak, check, answer */}
          <div className="action">
            {answer && (
              <section className="answer" role="status">
                <span>{answer.title} par kul kharcha</span>
                <strong>{rupees(answer.total)}</strong>
              </section>
            )}

            {/* confirm card if we have a draft, otherwise the mic */}
            {draft ? (
              // <ConfirmCard draft={draft} saving={saving} onSave={save}
              //   onCancel={() => setDraft(null)} />
                            <ConfirmCard draft={draft} language={language} saving={saving} onSave={save}
                onCancel={() => setDraft(null)} />
            ) : (
              <MicButton voice={voice} language={language} onLanguage={setLanguage} />
            )}
          </div>

          {/* headline, typing box, examples */}
          <div className="intro">
            <h2>Kharcha boliye, fasal ki laagat jaaniye</h2>
            <p>Mazdoor, khad, beej ya dawai: ek vakya boliye, hisaab fasal ke hisaab se jud jayega.</p>
            <form className="type-row" onSubmit={submitTyped}>
              <input aria-label="Ya type karein" value={text}
                onChange={(e) => setText(e.target.value)} placeholder="Ya yahan type karein" />
              <button>Aage</button>
            </form>
            <HowTo language={language} onTry={handleSentence} />
          </div>
        </div>

        {/* saved money */}
        <div className="dashboard">
          <CropTotals totals={totals} />
          <ExpenseList expenses={expenses} />
        </div>
      </main>
    </>
  )
}

export default App