import { useEffect, useState } from 'react'
import { speak } from '../hooks/useSpeech'
import { rupees } from '../services/api'

const CATEGORIES = ['Labour', 'Fertiliser', 'Seed', 'Irrigation', 'Spray', 'Tractor', 'Other']

// empty box -> null, otherwise a number
const toNumber = (value) => (value === '' ? null : Number(value))

// shows what the app understood, so the user can correct it before saving
function ConfirmCard({ t, draft, language, saving, onSave, onCancel }) {
  // "3 mazdoor, 1000 rupaye" is unclear: is 1000 for each one, or for all?
  const unclear = draft.quantity > 1 && draft.amount !== null && draft.rate === null
  const [asking, setAsking] = useState(unclear) // true until the user answers

  // speak once when the card opens: ask the question, or tell the balance
  useEffect(() => {
    const hindi = language === 'hi-IN'
    if (unclear) {
      speak(hindi ? `${draft.amount} रुपये हर एक के हैं, या सब मिलाकर?`
        : `Is ${draft.amount} rupees for each one, or the total?`, language)
    } else if (draft.advance && draft.amount) {
      const left = draft.amount - draft.advance
      if (left >= 0) {
        speak(hindi ? `बाकी ${left} रुपये देने हैं` : `Balance to pay is ${left} rupees`, language)
      }
    }
  }, [])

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

  function submit(event) {
    event.preventDefault() // stop the page from reloading
    onSave({
      crop: form.crop,
      category: form.category,
      quantity: toNumber(form.quantity),
      rate: toNumber(form.rate),
      amount: Number(form.amount),
      advance: toNumber(form.advance),
      originalText: draft.originalText,
    })
  }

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
            <option key={name}>{name}</option>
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
