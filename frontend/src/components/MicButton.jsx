const LANGUAGES = [
  { code: 'hi-IN', name: 'हिंदी' },
  { code: 'en-IN', name: 'English' },
]

// language choice and the big microphone button
function MicButton({ voice, language, onLanguage }) {
  return (
    <section className="card center">
      <div className="toggle">
        {LANGUAGES.map((item) => (
          <button type="button" key={item.code} disabled={voice.listening}
            aria-pressed={language === item.code} onClick={() => onLanguage(item.code)}>
            {item.name}
          </button>
        ))}
      </div>

      {voice.supported ? (
        <>
          <button type="button" className={voice.listening ? 'mic live' : 'mic'}
            aria-label={voice.listening ? 'Sunna band karein' : 'Bolna shuru karein'}
            onClick={() => (voice.listening ? voice.stop() : voice.start(language))}>
            <svg aria-hidden="true" width="52" height="52" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <rect x="9" y="3" width="6" height="11" rx="3" />
              <path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" />
            </svg>
          </button>
          <strong>{voice.listening ? 'Sun rahe hain… poora bolkar button dobara dabaiye' : 'Dabaiye aur boliye'}</strong>
          {voice.heard && <p className="quote">{voice.heard}</p>}
        </>
      ) : (
        <p className="ask">Is browser mein voice nahi hai. Chrome kholein ya type karein.</p>
      )}
      {voice.error && <p className="ask" role="alert">{voice.error}</p>}
    </section>
  )
}

export default MicButton