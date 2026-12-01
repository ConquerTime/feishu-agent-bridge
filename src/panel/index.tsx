import { render } from 'preact'
import './styles.css'
import { App } from './App'

if (typeof window !== 'undefined' && window.orca) {
  window.orca.on('theme', ({ colorScheme }) => {
    document.documentElement.dataset.theme = colorScheme
  })
  // When opened as a Main Tab via customEditors, acknowledge the document session cleanly
  if (window.orca.document) {
    void window.orca.document.get().catch(() => undefined)
  }
}

const root = document.getElementById('root')
if (root) {
  render(<App />, root)
}
