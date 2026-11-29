import { useRef, useState } from 'react'

// the browser's speech recognition (Chrome calls it webkitSpeechRecognition)
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition

// friendly messages for common microphone errors
const ERRORS = {
  'not-allowed': 'Microphone ki permission dijiye.',
  'no-speech': 'Kuch sunai nahi diya. Phir boliye.',
  network: 'Voice ke liye internet chahiye. Aap type bhi kar sakte hain.',
}

// custom hook: all the listening logic in one place
export function useSpeech(onSentence) {
  const [listening, setListening] = useState(false)
  const [heard, setHeard] = useState('') // words heard so far
  const [error, setError] = useState('')
  const recognitionRef = useRef(null) // remembers the object between redraws

  function start(language) {
    const recognition = new Recognition()
    // recognition.lang = language // 'hi-IN' or 'en-IN'
    // recognition.interimResults = true // show words while speaking
    // let sentence = ''
    recognition.lang = language // 'hi-IN' or 'en-IN'
    recognition.interimResults = true // show words while speaking
    recognition.continuous = true // keep listening through pauses, until the user stops
    let sentence = ''

    recognition.onresult = (event) => {
      // join all pieces heard so far
      sentence = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join(' ')
      setHeard(sentence)
    }
    recognition.onerror = (event) =>
      setError(ERRORS[event.error] ?? 'Awaaz samajh nahi aayi. Phir boliye.')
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

// reads a reply aloud using the browser's voice
export function speak(text, language) {
  if (!window.speechSynthesis) return
  window.speechSynthesis.cancel() // stop any earlier speech
  const reply = new SpeechSynthesisUtterance(text)
  reply.lang = language
  window.speechSynthesis.speak(reply)
}