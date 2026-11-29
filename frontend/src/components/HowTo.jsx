// example sentences for each voice language
const EXAMPLES = {
  'hi-IN': ['टमाटर में 3 मजदूर, 500 रुपये हर एक', 'टमाटर में कितना खर्चा हुआ?'],
  'en-IN': ['3 labour in tomato, 500 rupees each', 'How much did I spend on tomato?'],
}

// shows the three steps and clickable example sentences
// onTry runs an example, so the app can be tested without a mic
function HowTo({ t, language, onTry }) {
  return (
    <div className="howto">
      <ol className="steps">
        {t.steps.map((step, index) => (
          <li key={step}>
            <span className="number">{index + 1}</span> {step}
          </li>
        ))}
      </ol>

      <p>{t.tryHint}</p>
      <div className="examples">
        {EXAMPLES[language].map((sentence) => (
          <button type="button" key={sentence} onClick={() => onTry(sentence)}>
            {sentence}
          </button>
        ))}
      </div>
    </div>
  )
}

export default HowTo
