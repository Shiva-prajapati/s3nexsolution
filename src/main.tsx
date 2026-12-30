import { createRoot } from 'react-dom/client'
import './style.css'
import App from './App'

createRoot(document.getElementById('root')!).render(<App />)

if (location.hostname === 's3nexsolution.vercel.app') {
  void import('@vercel/analytics').then(({ inject }) =>
    inject({ beforeSend: (event) => ({ ...event, url: location.origin + location.pathname }) }),
  )
}
