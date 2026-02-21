import React, { useEffect, useState } from 'react'
import useStore from '../store/useStore'

export default function LandingPage() {
  const { setView, theme, toggleTheme } = useStore()
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 100)
    return () => clearTimeout(t)
  }, [])

  return (
    <div
      className="relative w-full h-screen overflow-hidden flex flex-col items-center justify-center"
      style={{ background: 'var(--bg-primary)' }}
    >
      {/* GIF Background */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          src="/factory-bg.gif"
          alt=""
          className="w-full h-full object-cover"
          style={{ opacity: 0.12, filter: 'saturate(0.4) brightness(0.8)' }}
        />
        {/* Gradient overlays */}
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(to bottom, var(--bg-primary) 0%, transparent 20%, transparent 80%, var(--bg-primary) 100%)'
        }} />
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(to right, var(--bg-primary) 0%, transparent 15%, transparent 85%, var(--bg-primary) 100%)'
        }} />
      </div>

      {/* Scanline overlay */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)',
      }} />

      {/* Grid bg */}
      <div className="absolute inset-0 grid-bg opacity-40" />

      {/* Corner brackets */}
      <div className="absolute top-8 left-8 w-12 h-12" style={{
        borderTop: '2px solid var(--accent)', borderLeft: '2px solid var(--accent)',
        opacity: 0.6
      }} />
      <div className="absolute top-8 right-8 w-12 h-12" style={{
        borderTop: '2px solid var(--accent)', borderRight: '2px solid var(--accent)',
        opacity: 0.6
      }} />
      <div className="absolute bottom-8 left-8 w-12 h-12" style={{
        borderBottom: '2px solid var(--accent)', borderLeft: '2px solid var(--accent)',
        opacity: 0.6
      }} />
      <div className="absolute bottom-8 right-8 w-12 h-12" style={{
        borderBottom: '2px solid var(--accent)', borderRight: '2px solid var(--accent)',
        opacity: 0.6
      }} />

      {/* Theme toggle */}
      <button
        onClick={toggleTheme}
        className="absolute top-6 right-24 z-20 flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded transition-all"
        style={{
          background: 'var(--bg-panel)',
          border: '1px solid var(--bg-panel-border)',
          color: 'var(--text-secondary)',
          fontFamily: 'Share Tech Mono, monospace',
        }}
      >
        {theme === 'dark' ? '☀ LIGHT' : '🌙 DARK'}
      </button>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center gap-6 text-center px-8">

        {/* Status indicator */}
        <div
          className={`flex items-center gap-2 text-xs transition-all duration-700 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          style={{ color: 'var(--accent)', fontFamily: 'Share Tech Mono, monospace', animationDelay: '0.2s' }}
        >
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'var(--accent)' }} />
          SYSTEM ONLINE — FACTORIZE v0.1.0
        </div>

        {/* Main title */}
        <div className={`transition-all duration-700 ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
          style={{ transitionDelay: '0.1s' }}>
          <h1
            className="anim-flicker"
            style={{
              fontFamily: 'Orbitron, sans-serif',
              fontSize: 'clamp(3.5rem, 10vw, 7rem)',
              fontWeight: 900,
              letterSpacing: '0.12em',
              color: 'var(--text-primary)',
              lineHeight: 1,
              textShadow: '0 0 60px rgba(0,200,255,0.3), 0 0 120px rgba(0,200,255,0.1)',
            }}
          >
            FACTORIZE
          </h1>
        </div>

        {/* Subtitle */}
        <div className={`transition-all duration-700 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          style={{ transitionDelay: '0.3s' }}>
          <p style={{
            fontFamily: 'Rajdhani, sans-serif',
            fontSize: '1.1rem',
            letterSpacing: '0.35em',
            color: 'var(--text-secondary)',
            textTransform: 'uppercase',
          }}>
            Factory Configurator & Visualizer
          </p>
        </div>

        {/* Divider */}
        <div className={`flex items-center gap-4 transition-all duration-700 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          style={{ transitionDelay: '0.4s' }}>
          <div style={{ width: 80, height: 1, background: 'linear-gradient(to right, transparent, var(--accent))' }} />
          <div style={{ width: 6, height: 6, background: 'var(--accent)', transform: 'rotate(45deg)' }} />
          <div style={{ width: 80, height: 1, background: 'linear-gradient(to left, transparent, var(--accent))' }} />
        </div>

        {/* CTA Buttons */}
        <div className={`flex gap-4 mt-4 transition-all duration-700 ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
          style={{ transitionDelay: '0.5s' }}>

          <button
            onClick={() => setView('configurator')}
            className="group relative px-8 py-3 font-bold text-sm tracking-widest uppercase overflow-hidden transition-all duration-200"
            style={{
              fontFamily: 'Orbitron, sans-serif',
              background: 'var(--accent)',
              color: '#000',
              fontSize: '0.75rem',
              letterSpacing: '0.15em',
              clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)',
            }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = '0 0 30px var(--accent)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
          >
            OPEN CONFIGURATOR
          </button>

          <button
            onClick={() => setView('simulator')}
            className="px-8 py-3 font-bold text-sm tracking-widest uppercase transition-all duration-200"
            style={{
              fontFamily: 'Orbitron, sans-serif',
              background: 'transparent',
              color: 'var(--accent)',
              fontSize: '0.75rem',
              letterSpacing: '0.15em',
              border: '1px solid var(--accent)',
              clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent-glow)'; e.currentTarget.style.boxShadow = '0 0 20px var(--accent-glow)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.boxShadow = 'none' }}
          >
            OPEN SIMULATOR
          </button>
        </div>

        {/* Stats row */}
        <div className={`flex gap-8 mt-6 transition-all duration-700 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          style={{ transitionDelay: '0.7s' }}>
          {[
            { label: 'Asset Types', value: '05' },
            { label: 'Grid Units', value: '64×48' },
            { label: 'View Modes', value: '02' },
          ].map(({ label, value }) => (
            <div key={label} className="text-center">
              <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '1.4rem', color: 'var(--accent)', fontWeight: 700 }}>{value}</div>
              <div style={{ fontSize: '0.7rem', letterSpacing: '0.15em', color: 'var(--text-secondary)', textTransform: 'uppercase', fontFamily: 'Share Tech Mono, monospace' }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom info bar */}
      <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-8 py-3"
        style={{ borderTop: '1px solid var(--bg-panel-border)', background: 'rgba(10,12,18,0.8)' }}>
        <span style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: '0.65rem', color: 'var(--text-dim)', letterSpacing: '0.1em' }}>
          POC BUILD — LEVEL 1
        </span>
        <span style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: '0.65rem', color: 'var(--text-dim)', letterSpacing: '0.1em' }}>
          BABYLON.JS + REACT + KONVA
        </span>
      </div>
    </div>
  )
}
