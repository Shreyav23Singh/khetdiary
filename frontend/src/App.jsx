import { useEffect, useRef, useState } from 'react'
import ConfirmCard from './components/ConfirmCard'
import BudgetCard from './components/BudgetCard'
import CropTotals from './components/CropTotals'
import ExpenseList from './components/ExpenseList'
import ActionTiles from './components/ActionTiles'
import PhotoBanner from './components/PhotoBanner'
import SeasonHero from './components/SeasonHero'
import NextStepCard from './components/NextStepCard'
import SaleCard from './components/SaleCard'
import SummaryCard from './components/SummaryCard'
import HowTo from './components/HowTo'
import MicButton from './components/MicButton'
import { repeatLast, speak, useSpeech } from './hooks/useSpeech'
import { deleteExpense, deleteSale, getBudget, getExpenses, getSales, getSummary, getTotals, parseText, rupees,
  saveBudget, saveConfirmation, saveExpense, saveSale } from './services/api'
import { TEXT } from './text'
import { NO_WORDS, RECEIVED_WORDS, YES_WORDS, hasWord, isRepeat } from './voiceWords'

// "yes" for a delete also includes the word delete itself
const DELETE_YES = [...YES_WORDS, 'delete', 'हटाओ', 'हटा', 'डिलीट']
import './App.css'

// a sentence with these words is a question, not a new expense
const QUESTION = /kitna|kitni|kitne|how much|कितना|कितनी|कितने/i
// a sentence with these words is about the season budget
const BUDGET = /budget|बजट/i
// "delete the last entry", "आखिरी एंट्री हटाओ": a delete word and a last word together
const DELETE_WORD = /delete|remove|hata|mita|हटा|मिटा|डिलीट/i
const LAST_WORD = /last|latest|aakhri|akhri|pichh?l|आखिरी|आखरी|अंतिम|पिछल/i
// "sold tomato for 50000", "टमाटर 50000 में बेचा": a selling word (a verb)
const SELL_VERB = /\bsold\b|\bsell\b|becha|bechi|bika\b|बेच|बिका|बिकी/i
// the word "sale" or "sales" as a noun
const SALE_NOUN = /\bsales?\b|bikri|बिक्री/i
// "season summary", "what is my profit", "मेरा मुनाफा कितना है"
const SUMMARY = /summary|saaraansh|saaransh|saransh|profit|loss|munafa|nafa|nuksan|nuksaan|सारांश|मुनाफा|मुनाफ़ा|नफा|नफ़ा|नुकसान|लाभ|हानि/i
// the labourer's answer: "mila" or "yes" means received
const LABOUR_YES = [...YES_WORDS, ...RECEIVED_WORDS]

// true: a complete sentence is saved at once, with fewer questions. VITE_AUTO_SAVE=off turns it off
const AUTO_SAVE = import.meta.env.VITE_AUTO_SAVE !== 'off'

// demo entries for trying the app (total 61000; sales 73000)
const DEMO_EXPENSES = [
  { crop: 'Tomato', category: 'Labour', quantity: 20, rate: 600, amount: 12000, advance: 5000 },
  { crop: 'Tomato', category: 'Seed', amount: 8000 },
  { crop: 'Tomato', category: 'Fertiliser', amount: 15000 },
  { crop: 'Tomato', category: 'Spray', amount: 4500 },
  { crop: 'Onion', category: 'Labour', quantity: 10, rate: 500, amount: 5000, advance: 2000 },
  { crop: 'Onion', category: 'Irrigation', amount: 6000 },
  { crop: 'Brinjal', category: 'Labour', quantity: 15, rate: 700, amount: 10500, advance: 10000 },
]

function App() {
  // state: when these values change, React redraws the screen
  const [text, setText] = useState('') // what is typed
  const [draft, setDraft] = useState(null) // parser's answer, waiting for confirm
  const [totals, setTotals] = useState([])
  const [expenses, setExpenses] = useState([])
  const [message, setMessage] = useState('') // a key from TEXT, like 'saved'
  const [saving, setSaving] = useState(false)
  const [language, setLanguage] = useState('hi-IN')
  const [page, setPage] = useState('home') // home or report
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const up = () => setOnline(true)
    const down = () => setOnline(false)
    window.addEventListener('online', up)
    window.addEventListener('offline', down)
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down) }
  }, [])
  const [answer, setAnswer] = useState(null) // reply to a question
  const [budget, setBudget] = useState(null) // budget, spent and left
  const [summary, setSummary] = useState(null) // season numbers
  const [sales, setSales] = useState([]) // saved sales
  const [saleDraft, setSaleDraft] = useState(null) // a sale waiting for confirm
  const [labourId, setLabourId] = useState(null) // entry where the labourer is being asked
  const labourRef = useRef(null) // same entry, always fresh inside voice callbacks
  const [demoBusy, setDemoBusy] = useState(false)
  const [hint, setHint] = useState('') // example sentence shown after a tile is tapped
  const [pendingId, setPendingId] = useState(null) // entry waiting for "yes, delete"
  const pendingRef = useRef(null) // same value, but always fresh inside voice callbacks
  const t = TEXT[language] // all screen words in the chosen language

  // gets saved data from the backend
  function loadData() {
    Promise.all([getTotals(), getExpenses(), getBudget(), getSummary(), getSales()])
      .then(([newTotals, newExpenses, newBudget, newSummary, newSales]) => {
        setTotals(newTotals)
        setExpenses(newExpenses)
        setBudget(newBudget)
        setSummary(newSummary)
        setSales(newSales)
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

  // marks one entry as "waiting for yes or no"
  function setPending(id) {
    pendingRef.current = id
    setPendingId(id)
    if (id === null) voice.stop() // stop listening when the question is over
  }

  // asks "delete the last entry?" aloud, then listens for yes or no
  function askDelete(expense) {
    if (!expense) {
      speak(t.spokenNoEntry, language)
      return
    }
    setPending(expense.id)
    // after the question, start listening for yes or no
    speak(t.deleteAsk(expense.crop, expense.amount), language, () => voice.start(language, true))
  }

  // removes the entry from the database, then refreshes the screen
  async function confirmDelete(expense) {
    setPending(null)
    try {
      await deleteExpense(expense.id)
      speak(t.spokenDeleted, language)
      loadData() // totals, budget and list change after a delete
    } catch {
      setMessage('deleteFailed')
    }
  }

  // the user's spoken answer to "delete it?"
  async function answerDelete(sentence) {
    const expense = expenses.find((item) => item.id === pendingRef.current)
    if (hasWord(sentence, NO_WORDS)) { // "no" first, so "nahi, mat hatao" cancels
      setPending(null)
      speak(t.spokenCancelled, language)
    } else if (expense) {
      await confirmDelete(expense) // the caller already checked this was a "yes"
    }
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

  // "Tomato 50000 mein becha": show a sale card, or explain what to say
  function handleSale(result) {
    if (result.crop && result.amount > 0) {
      if (AUTO_SAVE) {
        saveSaleNow(result.crop, result.amount, true) // clear sentence: save it, then say it
        return
      }
      setSaleDraft({ crop: result.crop, amount: result.amount })
    } else {
      setMessage('saleNeed')
      speak(t.saleNeed, language)
    }
  }

  // reads out the season summary
  async function handleSummary() {
    const latest = await getSummary()
    setSummary(latest)
    setText('')
    speak(t.summarySpeak(latest), language)
  }

  // saves the sale after the user confirms
  async function saveSaleNow(crop, amount, spokenFull = false) {
    setSaving(true)
    try {
      await saveSale(crop, amount)
      setSaleDraft(null)
      setText('')
      setMessage('')
      setMessage('saleSaved')
      speak(spokenFull ? t.saleSavedFull(crop, amount) : t.saleSaved, language)
      loadData()
    } catch {
      setMessage('saleFailed')
    } finally {
      setSaving(false)
    }
  }

  async function removeSale(sale) {
    try {
      await deleteSale(sale.id)
      speak(t.spokenDeleted, language)
      loadData()
    } catch {
      setMessage('deleteFailed')
    }
  }

  // asks the labourer aloud: "did you receive 5000 rupees?", then listens
  function askLabourer(expense) {
    labourRef.current = expense
    setLabourId(expense.id)
    const money = expense.advance > 0 ? expense.advance : expense.amount // the advance, or the full amount
    speak(t.labourAsk(money), language, () => { if (labourRef.current) voice.start(language, true) })
  }

  function stopLabourer() {
    labourRef.current = null
    setLabourId(null)
    window.speechSynthesis?.cancel()
    voice.stop()
  }

  // the labourer's spoken answer
  async function answerLabourer(sentence) {
    const expense = labourRef.current
    if (isRepeat(sentence)) { // "sorry, what?": ask again
      repeatLast(language, () => { if (labourRef.current) voice.start(language, true) })
      return
    }
    const no = hasWord(sentence, NO_WORDS) // "no" first, so "nahi mila" is a no
    if (!no && !hasWord(sentence, LABOUR_YES)) { // not clear: ask again
      speak(t.labourAgain, language, () => { if (labourRef.current) voice.start(language, true) })
      return
    }
    labourRef.current = null
    setLabourId(null)
    try {
      await saveConfirmation(expense.id, no ? 'No' : 'Yes')
      speak(no ? t.labourNo : t.labourYes, language)
      loadData()
    } catch {
      setMessage('labourFailed')
    }
  }

  // adds demo entries so the app can be tried quickly
  async function loadDemo() {
    setDemoBusy(true)
    try {
      const [oldExpenses, oldSales] = await Promise.all([getExpenses(), getSales()])
      for (const old of oldExpenses) await deleteExpense(old.id) // start clean
      for (const old of oldSales) await deleteSale(old.id)
      for (const row of DEMO_EXPENSES) {
        await saveExpense({ ...row, originalText: 'Demo data' })
      }
      await saveSale('Tomato', 55000)
      await saveSale('Onion', 18000)
      await saveBudget(80000)
      setText('')
      setMessage('demoDone')
      loadData()
    } catch {
      setMessage('noServer')
    } finally {
      setDemoBusy(false)
    }
  }

  // step 1: used by both voice and typing
  async function handleSentence(sentence) {
    setHint('')
    setText(sentence)
    setMessage('')
    setAnswer(null)
    setDraft(null) // close any old confirm card
    setSaleDraft(null)
    if (labourRef.current) { // the labourer is answering
      setText('')
      await answerLabourer(sentence)
      return
    }
    if (pendingRef.current !== null) { // we are waiting for yes or no about a delete
      if (isRepeat(sentence)) { // "sorry, what did you say?": say the question again
        setText('')
        repeatLast(language, () => voice.start(language, true))
        return
      }
      if (hasWord(sentence, NO_WORDS) || hasWord(sentence, DELETE_YES)) {
        setText('')
        await answerDelete(sentence) // it was an answer
        return
      }
      setPending(null) // it was something else: forget the delete and carry on
    }
    if (isRepeat(sentence) && sentence.trim().split(/\s+/).length <= 6) { // a short "say that again"
      setText('')
      repeatLast(language)
      return
    }
    if (DELETE_WORD.test(sentence) && LAST_WORD.test(sentence)) { // "delete the last entry"
      setText('')
      askDelete(expenses[0]) // the list is newest first
      return
    }
    try {
      const result = await parseText(sentence)
      if (BUDGET.test(sentence)) {
        await handleBudget(result.amount) // budget sentence: not an expense
      } else if ((SELL_VERB.test(sentence) || SALE_NOUN.test(sentence)) && result.amount > 0) {
        handleSale(result) // a sale: money received
      } else if (SELL_VERB.test(sentence) && result.amount === null) {
        handleSale(result) // "I sold tomato": no amount, so explain what to say
      } else if ((SUMMARY.test(sentence) || SALE_NOUN.test(sentence)) && result.amount === null) {
        await handleSummary() // "season summary", "what is my profit"
      } else if (QUESTION.test(sentence) && result.amount === null) {
        await answerQuestion(result.crop)
        setText('')
      } else if (AUTO_SAVE && isComplete(result)) {
        await autoSaveExpense(result) // clear sentence: no extra question
      } else {
        setDraft(result) // something is missing or unclear: ask
      }
    } catch {
      setMessage('notUnderstood')
    }
  }

  // the microphone always calls the NEWEST handleSentence, so it sees the latest data
  const handleSentenceRef = useRef(handleSentence)
  handleSentenceRef.current = handleSentence
  const voice = useSpeech((sentence) => handleSentenceRef.current(sentence)) // microphone

  function submitTyped(event) {
    event.preventDefault()
    if (text.trim() !== '') handleSentence(text.trim())
  }

  // step 2: save after the user confirms
  // a sentence is complete when it has a crop and an amount, and "each or total" is clear
  function isComplete(result) {
    const unclear = result.quantity > 1 && result.amount !== null && result.rate === null
    return Boolean(result.crop) && result.amount > 0 && !unclear
  }

  // saves a complete sentence at once, then says the total and the balance aloud
  async function autoSaveExpense(result) {
    setSaving(true)
    try {
      await saveExpense({
        crop: result.crop,
        category: result.category ?? 'Other',
        quantity: result.quantity,
        rate: result.rate,
        amount: result.amount,
        advance: result.advance,
        originalText: result.originalText,
      })
      const left = result.advance > 0 && result.amount - result.advance >= 0
        ? result.amount - result.advance
        : null // balance only when an advance was paid
      setText('')
      setMessage('saved')
      speak(t.spokenSavedFull(result.amount, left), language)
      loadData()
    } catch {
      setMessage('saveFailed')
    } finally {
      setSaving(false)
    }
  }

  // a tile was tapped: show an example and start listening
  function pickTile(tile) {
    if (tile.action === 'speak') {
      setHint(tile.example)
      window.speechSynthesis?.cancel()
      voice.start(language)
      return
    }
    setHint('')
    if (tile.action === 'season') { setPage('report'); window.scrollTo(0, 0); return }
    document.getElementById('sec-' + tile.action)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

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
          <h1 className="logo">
            <svg className="logo-mark" viewBox="0 0 32 32" aria-hidden="true"><path d="M5 27C4 14 12 5 28 4c1 15-6 23-20 24z" fill="#6fd15f" /><path d="M6 27C12 18 17 13 24 8" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" /></svg>
            {language === 'hi-IN' ? <>खेत<span>डायरी</span></> : <>Khet<span>Diary</span></>}
          </h1>
          <span className={online ? 'badge' : 'badge badge-off'}>{online ? t.online : t.offline}</span>
        </div>
      </header>

      <main className="wrap">
        {message && <p className="message" role="status">{t[message]}</p>}

        {page === 'report' ? (
        <div className="dashboard report">
          <button type="button" className="secondary back" onClick={() => setPage('home')}>{t.backHome}</button>
          <h2 className="report-title">{t.reportTitle}</h2>
          <PhotoBanner src="/farmer3.jpg" caption={t.seasonBanner} />
          <SeasonHero t={t} summary={summary} />
          <BudgetCard t={t} budget={budget} />
          <SummaryCard t={t} summary={summary} sales={sales} onDeleteSale={removeSale} />
          <CropTotals t={t} totals={totals} />
        </div>
        ) : (
          <>
        <SeasonHero t={t} summary={summary} />
        <section className="card quick">
          <ActionTiles t={t} onPick={pickTile} />
          {hint && <p className="hint">{t.tileHint} "{hint}"</p>}
        </section>

        {/* mic panel. phone: mic first. laptop: text left, mic right */}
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
            ) : saleDraft ? (
              <SaleCard t={t} draft={saleDraft} language={language} saving={saving}
                onSave={saveSaleNow} onCancel={() => setSaleDraft(null)} />
            ) : (
              <MicButton t={t} voice={voice} language={language} onLanguage={setLanguage} />
            )}
          </div>

          {/* headline, typing box, examples */}
          <div className="intro">
            <img className="photo" src="/farmer1.jpg" alt="" />
            <span className="pill-tag"><b>{t.heroTag.split(' · ')[0]}</b> {t.heroTag.split(' · ')[1]}</span>
            <h2>{t.headline.split(/(?<=[,.]) /)[0]} <em>{t.headline.split(/(?<=[,.]) /).slice(1).join(' ')}</em></h2>
            <p>{t.intro}</p>
            <form className="type-row" onSubmit={submitTyped}>
              <input aria-label={t.typeLabel} value={text}
                onChange={(e) => setText(e.target.value)} placeholder={t.typePlaceholder} />
              <button>{t.next}</button>
            </form>
            <HowTo t={t} language={language} onTry={handleSentence} />
          </div>
        </div>

        <div className="dashboard">
          <NextStepCard t={t} summary={summary} />
          <PhotoBanner src="/farmer4.jpg" caption={t.labourBanner} />
          <div id="sec-expenses"></div>
          <div id="sec-labour"></div>
          <ExpenseList t={t} expenses={expenses} pendingId={pendingId}
            labourId={labourId} onAskLabourer={askLabourer} onCancelLabourer={stopLabourer}
            onAskDelete={askDelete} onCancelDelete={() => setPending(null)}
            onDelete={confirmDelete} />
          <button type="button" className="secondary" disabled={demoBusy} onClick={loadDemo}>
            {t.demoButton}
          </button>
        </div>
          </>
        )}
      </main>
    </>
  )
}

export default App
