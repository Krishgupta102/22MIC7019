import React from 'react'
import ReactDOM from 'react-dom/client'
import { initLoggerConfig } from 'logging_middleware'
import App from './App.tsx'

// Bootstrap the logging middleware with Vite-injected environment variables.
// This must run before any Log() calls in the app.
initLoggerConfig({
  logServerUrl: (import.meta.env.VITE_API_BASE_URL as string) ?? 'http://localhost:4000',
  enableConsoleEcho: import.meta.env.DEV as boolean,
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
