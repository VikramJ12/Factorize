import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'

// StrictMode removed — causes Babylon.js WebGL context to be deleted on double-mount
ReactDOM.createRoot(document.getElementById('root')).render(<App />)