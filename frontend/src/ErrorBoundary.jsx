import { Component } from 'react'

// if something crashes, show a message and a reload button instead of a blank screen
class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null } }
  static getDerivedStateFromError(error) { return { error } }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 24, fontFamily: 'sans-serif' }}>
          <h2>कुछ गड़बड़ हो गई / Something went wrong</h2>
          <p style={{ color: '#9a2112' }}>{String(this.state.error && this.state.error.message)}</p>
          <button style={{ fontSize: 20, padding: '12px 24px' }} onClick={() => window.location.reload()}>फिर से खोलें / Reload</button>
        </div>
      )
    }
    return this.props.children
  }
}

export default ErrorBoundary
