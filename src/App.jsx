import React, { useEffect, useState } from 'react'
import useStore from './store/useStore'
import { measureAllModels } from './services/ModelRegistry'
import LandingPage from './views/LandingPage'
import ConfiguratorView from './views/ConfiguratorView'
import SimulatorView from './views/SimulatorView'
import TopBar from './components/TopBar'
import './index.css'

export default function App() {
  const { view, theme, setMeasuredSizes } = useStore()
  const [measuring, setMeasuring] = useState(false)
  const [measureDone, setMeasureDone] = useState(false)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // Measure models on first workspace entry
  useEffect(() => {
    if ((view === 'configurator' || view === 'simulator') && !measureDone && !measuring) {
      setMeasuring(true)
      measureAllModels().then(sizes => {
        setMeasuredSizes(sizes)
        setMeasureDone(true)
        setMeasuring(false)
      })
    }
  }, [view, measureDone, measuring])

  const isWorkspace = view === 'configurator' || view === 'simulator'

  return (
    <div className="w-screen h-screen flex flex-col overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
      {view === 'landing' && <LandingPage />}
      {isWorkspace && (
        <>
          <TopBar activeView={view} measuring={measuring} />
          <div className="flex flex-1 overflow-hidden relative">
            {measuring && (
              <div className="absolute inset-0 z-50 flex items-center justify-center"
                style={{ background: 'rgba(10,10,10,0.85)', backdropFilter: 'blur(4px)' }}>
                <div className="text-center">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="animate-pulse" style={{ color: 'var(--accent)', fontSize: '1.2rem' }}>▮</span>
                    <span style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '1rem', letterSpacing: '0.2em', color: 'var(--accent)' }}>
                      CALIBRATING ASSETS
                    </span>
                    <span className="animate-pulse" style={{ color: 'var(--accent)', fontSize: '1.2rem' }}>▮</span>
                  </div>
                  <p style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: '0.72rem', color: 'var(--text-secondary)', letterSpacing: '0.1em' }}>
                    MEASURING MODEL DIMENSIONS...
                  </p>
                </div>
              </div>
            )}
            {view === 'configurator' && <ConfiguratorView />}
            {view === 'simulator' && <SimulatorView />}
          </div>
        </>
      )}
    </div>
  )
}