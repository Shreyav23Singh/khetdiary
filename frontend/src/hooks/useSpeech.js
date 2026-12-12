import { useRef, useState } from 'react'

// the browser's speech recognition (Chrome calls it webkitSpeechRecognition)
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition

// custom hook: all the listening logic in one place
export function useSpeech(onSentence) {
  const [listening, setListening] = useState(false)
  const [heard, setHeard] = useState('') // words heard so far
  const [error, setError] = useState('')
  const recognitionRef = useRef(null) // remembers the object between redraws

  // once = true: stop by itself after one answer (used for yes / no answers)
  function start(language, once = false) {
    const recognition = new Recognition()
    recognition.lang = language // 'hi-IN' or 'en-IN'
    recognition.interimResults = true // show words while speaking
    recognition.continuous = !once // keep listening through pauses, unless we only want one answer
    let sentence = ''

    recognition.onresult = (event) => {
      // join all pieces heard so far
      sentence = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join(' ')
      setHeard(sentence)
    }
    recognition.onerror = (event) => setError(event.error) // the screen shows the message
    recognition.onend = () => {
      setListening(false)
      if (sentence.trim()) onSentence(sentence.trim()) // send to the app
    }

    setHeard('')
    setError('')
    setListening(true)
    recognitionRef.current = recognition
    recognition.start() // the browser asks for the microphone
  }

  const stop = () => recognitionRef.current?.stop()

  return { supported: Boolean(Recognition), listening, heard, error, start, stop }
}

// the last words the app said, kept so it can say them again
let lastSpoken = ''

// says the last words again ("sorry, what did you say?")
export function repeatLast(language, onEnd) {
  if (lastSpoken) speak(lastSpoken, language, onEnd)
  else if (onEnd) onEnd()
}

// reads a reply aloud using the browser's voice
// onEnd (optional) runs when the voice has finished speaking
let speakId = 0 // counts the speak calls, so a cancelled voice can not trigger the next step

export function speak(text, language, onEnd) {
  lastSpoken = text // remember it for repeatLast
  if (!window.speechSynthesis) {
    if (onEnd) onEnd()
    return
  }
  const myId = ++speakId // this call is now the newest one
  window.speechSynthesis.cancel() // stop any earlier speech
  // Chrome can drop a voice that starts right after cancel(), so wait a moment first
  setTimeout(() => {
    if (myId !== speakId) return // a newer speak call replaced this one
    const reply = new SpeechSynthesisUtterance(text)
    reply.lang = language
    // run onEnd only if no newer speak call came after this one
    reply.onend = () => { if (myId === speakId && onEnd) onEnd() }
    window.speechSynthesis.speak(reply)
  }, 120)
}
