import { useState,useEffect } from 'react' //UseState(Stores Data) UseEffect(Used to perform side effects in function components)
import './App.css'

function App() {
  const [message, setMessage] = useState('Connecting...')

  useEffect(() => {   // Fetch the message from the backend
    fetch('/api/health')
      .then((response) => {
        if (!response.ok) throw new Error('Request failed')
        return response.text() //text -  Get the response text
      })
      .then((text) => setMessage(text)) 
      .catch(() => setMessage('Backend not reachable'))  //setMessage- If the backend is not reachable, it will show "Backend not reachable"
  }, [])

  return (
    <main>
      <h1>KhetDiary</h1>
      <p>{message}</p> 
    </main>
  )
}

export default App