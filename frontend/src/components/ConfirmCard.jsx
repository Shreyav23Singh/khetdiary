import { useState } from 'react'
import { rupees } from '../services/api'

const CATEGORIES = ['Labour', 'Fertiliser', 'Seed', 'Irrigation', 'Spray', 'Tractor', 'Other']

// empty box -> null, otherwise a number
const toNumber = (value) => (value === '' ? null : Number(value))

// shows what the app understood, so the user can correct it before saving
function ConfirmCard({ draft, saving, onSave, onCancel }) {
  // the form starts with the parser's answer; ?? means "if missing, use this"
  const [form, setForm] = useState({
    crop: draft.crop ?? '',
    category: draft.category ?? 'Other',
    quantity: draft.quantity ?? '',
    rate: draft.rate ?? '',
    amount: draft.amount ?? '',
  })

  // runs whenever the user edits a box
  function change(field, value) {
    const next = { ...form, [field]: value } // copy the form, change one field
    const isPart = field === 'quantity' || field === 'rate'
    if (isPart && next.quantity !== '' && next.rate !== '') {
      next.amount = Number(next.quantity) * Number(next.rate) // new total
    }
    if (field === 'amount') next.rate = '' // typed total replaces the rate
    setForm(next) // React redraws the screen
  }

  // save is allowed only with a crop and an amount above zero
  const canSave = form.crop.trim() !== '' && Number(form.amount) > 0

  function submit(event) {
    event.preventDefault() // stop the page from reloading
    onSave({
      crop: form.crop,
      category: form.category,
      quantity: toNumber(form.quantity),
      rate: toNumber(form.rate),
      amount: Number(form.amount),
      originalText: draft.originalText,
    })
  }

  return (
    <form className="card" onSubmit={submit}>
      <h2>Kya yeh sahi hai?</h2>
      <p className="quote">"{draft.originalText}"</p>

      <label>
        Fasal
        <input value={form.crop} onChange={(e) => change('crop', e.target.value)} />
      </label>
      {form.crop.trim() === '' && <p className="ask">Kaunsi fasal? Naam likhiye.</p>}

      <label>
        Kharcha kis cheez ka
        <select value={form.category} onChange={(e) => change('category', e.target.value)}>
          {CATEGORIES.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>

      <div className="row">
        <label>
          Kitne
          <input type="number" min="0" step="any" value={form.quantity}
            onChange={(e) => change('quantity', e.target.value)} />
        </label>
        <label>
          Har ek (₹)
          <input type="number" min="0" step="any" value={form.rate}
            onChange={(e) => change('rate', e.target.value)} />
        </label>
      </div>

      <label>
        Kul kharcha (₹)
        <input type="number" min="0" step="any" value={form.amount}
          onChange={(e) => change('amount', e.target.value)} />
      </label>
      {!(Number(form.amount) > 0) && <p className="ask">Kitne rupaye? Raashi likhiye.</p>}

      {Number(form.amount) > 0 && <p className="total">{rupees(form.amount)}</p>}

      <button className="primary" disabled={!canSave || saving}>
        Haan, save karein
      </button>
      <button type="button" className="secondary" onClick={onCancel}>
        Cancel
      </button>
    </form>
  )
}

export default ConfirmCard