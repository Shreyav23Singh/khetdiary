import { useEffect, useRef, useState } from 'react'
import { repeatLast, speak, useSpeech } from '../hooks/useSpeech'
import { NO_WORDS, YES_WORDS, hasWord, isRepeat } from '../voiceWords'

// shows a sale the app understood ("sold tomato for 50000") and asks "save or cancel?" by voice
function SaleCard({ t, draft, language, saving, onSave, onCancel }) {
  const [crop, setCrop] = useState(draft.crop)
  const [amount, setAmount] = useState(draft.amount)
  const closed = useRef(false) // true once this card has been closed

  const canSave = crop.trim() !== '' && Number(amount) > 0

  // runs when the user answers by voice
  function handleVoice(sentence) {
    if (closed.current) return
    if (isRepeat(sentence)) { // "sorry, what did you say?"
      repeatLast(language, () => { if (!closed.current) listen() })
    } else if (hasWord(sentence, NO_WORDS)) { // "no" first, so "nahi, save mat karo" cancels
      speak(t.spokenCancelled, language)
      onCancel()
    } else if (hasWord(sentence, YES_WORDS)) {
      if (canSave && !saving) onSave(crop, Number(amount))
    } else {
      speak(t.voiceRepeatSave, language, () => { if (!closed.current) listen() })
    }
  }

  // the microphone always calls the NEWEST handleVoice, so it sees the latest form
  const handleVoiceRef = useRef(handleVoice)
  handleVoiceRef.current = handleVoice
  const voice = useSpeech((sentence) => handleVoiceRef.current(sentence))

  // stop the app's own voice, then listen (otherwise the mic hears the app speak)
  function listen() {
    window.speechSynthesis?.cancel()
    voice.start(language, true)
  }

  // when the card opens: read the sale aloud and ask, then listen
  useEffect(() => {
    closed.current = false
    speak(t.saleAsk(draft.crop, draft.amount), language, () => { if (!closed.current) listen() })
    return () => {
      closed.current = true
      window.speechSynthesis?.cancel()
      voice.stop()
    }
  }, [])

  return (
    <form className="card" onSubmit={(e) => { e.preventDefault(); if (canSave) onSave(crop, Number(amount)) }}>
      <h2>{t.saleTitle}</h2>
      <label>
        {t.saleCrop}
        <input value={crop} onChange={(e) => setCrop(e.target.value)} />
      </label>
      <label>
        {t.saleAmount}
        <input type="number" min="0" step="any" value={amount}
          onChange={(e) => setAmount(e.target.value)} />
      </label>

      <button type="button" className="secondary" onClick={listen}>
        {voice.listening ? t.voiceListening : t.voiceAnswer}
      </button>
      <p className="muted">{t.voiceHintSave}</p>
      {voice.heard && <p className="quote">{voice.heard}</p>}
      <button type="button" className="secondary"
        onClick={() => repeatLast(language, () => { if (!closed.current) listen() })}>
        {t.repeatButton}
      </button>
      <button className="primary" disabled={!canSave || saving}>{t.save}</button>
      <button type="button" className="secondary" onClick={onCancel}>{t.cancel}</button>
    </form>
  )
}

export default SaleCard
