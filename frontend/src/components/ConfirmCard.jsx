import { useEffect, useRef, useState } from 'react'
import { repeatLast, speak, useSpeech } from '../hooks/useSpeech'
import { parseText, rupees } from '../services/api'
import { catIcon } from '../text'
import { EACH_WORDS, NO_WORDS, TOTAL_WORDS, YES_WORDS, hasWord, isRepeat } from '../voiceWords'

const CATEGORIES = ['Labour', 'Fertiliser', 'Seed', 'Irrigation', 'Spray', 'Tractor', 'Other']

// empty box -> null, otherwise a number
const toNumber = (value) => (value === '' ? null : Number(value))

// shows what the app understood, so the user can correct it before saving
function ConfirmCard({ t, draft, language, saving, onSave, onCancel }) {
  // "3 mazdoor, 1000 rupaye" is unclear: is 1000 for each one, or for all?
  const unclear = draft.quantity > 1 && draft.amount !== null && draft.rate === null
  const [asking, setAsking] = useState(unclear) // true until the user answers

  // the form starts with the parser's answer; ?? means "if missing, use this"
  const [form, setForm] = useState({
    crop: draft.crop ?? '',
    category: draft.category ?? 'Other',
    quantity: draft.quantity ?? '',
    rate: draft.rate ?? '',
    amount: draft.amount ?? '',
    advance: draft.advance ?? '', // money already paid
  })

  // the user's answer: the money is for each one
  function chooseEach() {
    setForm({ ...form, rate: draft.amount, amount: draft.quantity * draft.amount })
    setAsking(false)
  }

  // runs whenever the user edits a box
  function change(field, value) {
    setAsking(false) // editing by hand also answers the question
    const next = { ...form, [field]: value } // copy the form, change one field
    const isPart = field === 'quantity' || field === 'rate'
    if (isPart && next.quantity !== '' && next.rate !== '') {
      next.amount = Number(next.quantity) * Number(next.rate) // new total
    }
    if (field === 'amount') next.rate = '' // typed total replaces the rate
    setForm(next) // React redraws the screen
  }

  // balance = total cost minus advance
  const balance = Number(form.amount) - Number(form.advance)

  // save is allowed only with a crop and an amount above zero
  const canSave = !asking && form.crop.trim() !== '' && Number(form.amount) > 0

  // the expense as the form shows it now
  function buildExpense() {
    return {
      crop: form.crop,
      category: form.category,
      quantity: toNumber(form.quantity),
      rate: toNumber(form.rate),
      amount: Number(form.amount),
      advance: toNumber(form.advance),
      originalText: draft.originalText,
    }
  }

  function submit(event) {
    event.preventDefault() // stop the page from reloading
    onSave(buildExpense())
  }

  const closed = useRef(false) // true once this card has been closed

  // asks for the next thing by voice, then listens. f = the form values to check
  function askNext(f, withBalance) {
    const hindi = language === 'hi-IN'
    let words = ''
    const left = Number(f.amount) - Number(f.advance)
    if (withBalance && Number(f.advance) > 0 && Number(f.amount) > 0 && left >= 0) {
      words += hindi ? `आपको ${left} रुपये और देने हैं। ` : `You need to pay ${left} rupees more. `
    }
    if (f.crop.trim() === '') { // the crop is missing: ask for it
      words += hindi ? 'कौन सी फसल? फसल का नाम बोलिए।' : 'Which crop? Please say the crop name.'
    } else if (!(Number(f.amount) > 0)) { // the amount is missing: ask for it
      words += hindi ? 'कितने रुपये? रकम बोलिए।' : 'How many rupees? Please say the amount.'
    } else { // everything is there: ask to save
      words += hindi ? 'सेव करूँ या कैंसिल?' : 'Save or cancel?'
    }
    speak(words, language, () => { if (!closed.current) listen() })
  }

  // runs when the user answers by voice
  async function handleVoice(sentence) {
    if (closed.current) return // the card is gone: ignore any late answer
    if (isRepeat(sentence)) { // "sorry, what did you say?": say it again, then listen
      repeatLast(language, () => { if (!closed.current) listen() })
      return
    }
    if (asking) { // first answer the "each or total?" question
      if (hasWord(sentence, TOTAL_WORDS)) {
        setAsking(false) // the money is the total for all
      } else if (hasWord(sentence, EACH_WORDS)) {
        chooseEach() // the money is for each one
      } else {
        speak(t.voiceRepeatAsk, language, () => { if (!closed.current) listen() })
      }
      return
    }
    if (form.crop.trim() !== '') { // a crop name now means a correction: "no, it is lady finger"
      try {
        const said = (await parseText(sentence)).crop
        if (said && said.toLowerCase() !== form.crop.trim().toLowerCase()) {
          const next = { ...form, crop: said }
          setForm(next)
          askNext(next, false)
          return
        }
      } catch { /* backend not reachable: carry on */ }
    }
    if (hasWord(sentence, NO_WORDS)) { // "no" first, so "nahi, save mat karo" cancels
      speak(t.spokenCancelled, language)
      onCancel()
      return
    }
    if (form.crop.trim() === '') { // we asked "which crop?": the answer is the crop name
      let crop = sentence.trim()
      try {
        const result = await parseText(sentence) // the parser knows crop names in Hindi and English
        if (result.crop) crop = result.crop
      } catch { /* backend not reachable: use the words as they are */ }
      const next = { ...form, crop }
      setForm(next)
      askNext(next, false)
      return
    }
    if (!(Number(form.amount) > 0)) { // we asked "how many rupees?": the answer is the amount
      let amount = null
      try {
        amount = (await parseText(sentence)).amount // the parser reads lakh, hazaar and so on
      } catch { /* backend not reachable */ }
      if (amount > 0) {
        const next = { ...form, amount }
        setForm(next)
        askNext(next, true)
      } else {
        speak(t.voiceNoAmount, language, () => { if (!closed.current) listen() })
      }
      return
    }
    if (hasWord(sentence, YES_WORDS)) {
      if (canSave && !saving) {
        onSave(buildExpense()) // same as pressing the save button
      } else {
        speak(t.voiceNeedInfo, language)
      }
    } else {
      speak(t.voiceRepeatSave, language, () => { if (!closed.current) listen() })
    }
  }

  // the microphone always calls the NEWEST handleVoice, so it sees the latest form
  const handleVoiceRef = useRef(handleVoice)
  handleVoiceRef.current = handleVoice
  const voice = useSpeech((sentence) => handleVoiceRef.current(sentence)) // microphone for the answer

  // stop the app's own voice, then listen (otherwise the mic hears the app speak)
  function listen() {
    window.speechSynthesis?.cancel()
    voice.start(language, true) // true: stop by itself after one answer
  }

  // when the card opens, and after the each-or-total question is answered:
  // the app says the balance and asks for the next thing, then listens
  useEffect(() => {
    let stale = false // set to true if this effect is replaced or the card closes
    const hindi = language === 'hi-IN'
    if (asking) {
      speak(hindi ? `${draft.amount} रुपये हर एक के हैं, या सब मिलाकर?`
        : `Is ${draft.amount} rupees for each one, or the total?`, language,
      () => { if (!stale && !closed.current) listen() })
      return () => { stale = true }
    }
    askNext(form, true)
    return () => { stale = true }
  }, [asking])

  // when the card closes: stop speaking and listening
  useEffect(() => {
    closed.current = false
    return () => {
      closed.current = true
      window.speechSynthesis?.cancel()
      voice.stop()
    }
  }, [])

  return (
    <form className="card" onSubmit={submit}>
      <h2>{t.confirmTitle}</h2>
      <p className="quote">"{draft.originalText}"</p>

      {asking && (
        <>
          <p className="ask" role="alert">
            {t.askEachOrTotal(rupees(draft.amount), draft.quantity)}
          </p>
          <button type="button" className="secondary" onClick={chooseEach}>
            {t.eachButton(rupees(draft.quantity * draft.amount))}
          </button>
          <button type="button" className="secondary" onClick={() => setAsking(false)}>
            {t.totalButton(rupees(draft.amount),
              rupees(Math.round(draft.amount / draft.quantity)))}
          </button>
        </>
      )}

      <label>
        {t.crop}
        <input value={form.crop} onChange={(e) => change('crop', e.target.value)} />
      </label>
      {form.crop.trim() === '' && <p className="ask">{t.askCrop}</p>}

      <label>
        {t.category}
        <select value={form.category} onChange={(e) => change('category', e.target.value)}>
          {CATEGORIES.map((name) => (
            <option key={name} value={name}>{catIcon(name)} {t.catName(name)}</option>
          ))}
        </select>
      </label>

      <div className="row">
        <label>
          {t.quantity}
          <input type="number" min="0" step="any" value={form.quantity}
            onChange={(e) => change('quantity', e.target.value)} />
        </label>
        <label>
          {t.rate}
          <input type="number" min="0" step="any" value={form.rate}
            onChange={(e) => change('rate', e.target.value)} />
        </label>
      </div>

      <label>
        {t.amount}
        <input type="number" min="0" step="any" value={form.amount}
          onChange={(e) => change('amount', e.target.value)} />
      </label>
      {!(Number(form.amount) > 0) && <p className="ask">{t.askAmount}</p>}

      {!asking && Number(form.amount) > 0 && <p className="total">{rupees(form.amount)}</p>}

      <label>
        {t.advanceLabel}
        <input type="number" min="0" step="any" value={form.advance}
          onChange={(e) => change('advance', e.target.value)} />
      </label>
      {!asking && Number(form.advance) > 0 && Number(form.amount) > 0 && (
        <p className="balance">
          {balance >= 0 ? t.balanceDue : t.paidExtra}
          <strong>{rupees(Math.abs(balance))}</strong>
        </p>
      )}

      {voice.supported && (
        <>
          <button type="button" className="secondary"
            onClick={() => (voice.listening ? voice.stop() : listen())}>
            {voice.listening ? t.voiceListening : t.voiceAnswer}
          </button>
          <p className="muted">{asking ? t.voiceHintAsk : t.voiceHintSave}</p>
          {voice.heard && <p className="quote">{voice.heard}</p>}
          <button type="button" className="secondary" onClick={() => repeatLast(language)}>
            {t.repeatButton}
          </button>
        </>
      )}

      <button className="primary" disabled={!canSave || saving}>
        {t.save}
      </button>
      <button type="button" className="secondary" onClick={onCancel}>
        {t.cancel}
      </button>
    </form>
  )
}

export default ConfirmCard
