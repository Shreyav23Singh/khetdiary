import { useEffect, useState } from 'react'
import ConfirmCard from './components/ConfirmCard'
import BudgetCard from './components/BudgetCard'
import CropTotals from './components/CropTotals'
import ExpenseList from './components/ExpenseList'
import HowTo from './components/HowTo'
import MicButton from './components/MicButton'
import { speak, useSpeech } from './hooks/useSpeech'
import { getBudget, getExpenses, getTotals, parseText, rupees, saveBudget, saveExpense } from './services/api'
import { TEXT } from './text'
import './App.css'

// a sentence with these words is a question, not a new expense
const QUESTION = /kitna|kitni|kitne|how much|कितना|कितनी|कितने/i
// a sentence with these words is about the season budget
const BUDGET = /budget|बजट/i

function App() {
  // state: when these values change, React redraws the screen
  const [text, setText] = useState('') // what is typed
  const [draft, setDraft] = useState(null) // parser's answer, waiting for confirm
  const [totals, setTotals] = useState([])
  const [expenses, setExpenses] = useState([])
  const [message, setMessage] = useState('') // a key from TEXT, like 'saved'
  const [saving, setSaving] = useState(false)
  const [language, setLanguage] = useState('hi-IN')
  const [answer, setAnswer] = useState(null) // reply to a question
  const [budget, setBudget] = useState(null) // budget, spent and left
  const t = TEXT[language] // all screen words in the chosen language

  // gets saved data from the backend
  function loadData() {
    Promise.all([getTotals(), getExpenses(), getBudget()])
      .then(([newTotals, newExpenses, newBudget]) => {
        setTotals(newTotals)
        setExpenses(newExpenses)
        setBudget(newBudget)
      })
      .catch(() => setMessage('noServer'))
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
    setAnswer({ crop, total })
    const reply = language === 'hi-IN'
      ? `${crop ?? 'सभी फसलों'} पर कुल खर्चा ${total} रुपये`
      : `Total spent on ${crop ?? 'all crops'} is ${total} rupees`
    speak(reply, language)
  }

  // "Is season ka budget 1.3 lakh": set the budget. No amount: just tell what is left
  async function handleBudget(amount) {
    // save the new budget, or only read the old one if no amount was said
    const status = amount ? await saveBudget(amount) : await getBudget()
    setBudget(status)
    setText('')
    const reply = language === 'hi-IN'
      ? `बजट ${status.budget} रुपये। अब तक खर्चा ${status.spent} रुपये, बचा ${status.left} रुपये`
      : `Budget is ${status.budget} rupees. Spent ${status.spent}, left ${status.left} rupees`
    speak(reply, language)
  }

  // step 1: used by both voice and typing
  async function handleSentence(sentence) {
    setText(sentence)
    setMessage('')
    setAnswer(null)
    setDraft(null) // close any old confirm card
    try {
      const result = await parseText(sentence)
      if (BUDGET.test(sentence)) {
        await handleBudget(result.amount) // budget sentence: not an expense
      } else if (QUESTION.test(sentence) && result.amount === null) {
        await answerQuestion(result.crop)
        setText('')
      } else {
        setDraft(result)
      }
    } catch {
      setMessage('notUnderstood')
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
      setMessage('saved')
      speak(t.spokenSaved, language) // say it aloud too
      loadData() // refresh totals
    } catch {
      setMessage('saveFailed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <header>
        <div className="wrap head">
          <h1>KhetDiary</h1>
          <span className="badge">{t.badge}</span>
        </div>
      </header>

      <main className="wrap">
        {message && <p className="message" role="status">{t[message]}</p>}

        {/* top panel. phone: mic first. laptop: text left, mic right */}
        <div className="hero">
          {/* speak, check, answer */}
          <div className="action">
            {answer && (
              <section className="answer" role="status">
                <span>{t.answerTitle(answer.crop)}</span>
                <strong>{rupees(answer.total)}</strong>
              </section>
            )}

            {/* confirm card if we have a draft, otherwise the mic */}
            {draft ? (
              <ConfirmCard t={t} draft={draft} language={language} saving={saving}
                onSave={save} onCancel={() => setDraft(null)} />
            ) : (
              <MicButton t={t} voice={voice} language={language} onLanguage={setLanguage} />
            )}
          </div>

          {/* headline, typing box, examples */}
          <div className="intro">
            <h2>{t.headline}</h2>
            <p>{t.intro}</p>
            <form className="type-row" onSubmit={submitTyped}>
              <input aria-label={t.typeLabel} value={text}
                onChange={(e) => setText(e.target.value)} placeholder={t.typePlaceholder} />
              <button>{t.next}</button>
            </form>
            <HowTo t={t} language={language} onTry={handleSentence} />
          </div>
        </div>

        {/* saved money */}
        <div className="dashboard">
          <BudgetCard t={t} budget={budget} />
          <CropTotals t={t} totals={totals} />
          <ExpenseList t={t} expenses={expenses} />
        </div>
      </main>
    </>
  )
}

export default App
