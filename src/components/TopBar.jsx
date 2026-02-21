import React from 'react'
import useStore from '../store/useStore'

export default function TopBar({ activeView }) {
  const { setView, theme, toggleTheme } = useStore()

  return (
    <div
      className="flex items-center justify-between px-4 h-11 flex-shrink-0 z-50"
      style={{
        background: 'var(--bg-panel)',
        borderBottom: '1px solid var(--bg-panel-border)',
      }}
    >
      {/* Logo */}
      <button
        onClick={() => setView('landing')}
        className="flex items-center gap-3 group"
      >
        <div className="w-6 h-6 flex items-center justify-center" style={{
          background: 'var(--accent)',
          clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
        }} />
        <span style={{
          fontFamily: 'Orbitron, sans-serif',
          fontSize: '0.85rem',
          fontWeight: 700,
          letterSpacing: '0.15em',
          color: 'var(--text-primary)',
        }}>
          FACTORIZE
        </span>
        <span style={{
          fontFamily: 'Share Tech Mono, monospace',
          fontSize: '0.6rem',
          color: 'var(--text-dim)',
          letterSpacing: '0.1em',
        }}>
          v0.1
        </span>
      </button>

      {/* Mode Toggle */}
      <div className="flex items-center" style={{
        border: '1px solid var(--bg-panel-border)',
        borderRadius: '3px',
        overflow: 'hidden',
      }}>
        {['configurator', 'simulator'].map(mode => (
          <button
            key={mode}
            onClick={() => setView(mode)}
            className="px-4 py-1.5 text-xs font-semibold tracking-widest uppercase transition-all duration-200"
            style={{
              fontFamily: 'Orbitron, sans-serif',
              fontSize: '0.6rem',
              letterSpacing: '0.1em',
              background: activeView === mode ? 'var(--accent)' : 'transparent',
              color: activeView === mode ? '#000' : 'var(--text-secondary)',
            }}
          >
            {mode === 'configurator' ? '◼ CONFIGURATOR' : '▶ SIMULATOR'}
          </button>
        ))}
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-3">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          title="Toggle light/dark mode"
          className="px-3 py-1 text-xs rounded transition-all"
          style={{
            fontFamily: 'Share Tech Mono, monospace',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--bg-panel-border)',
            color: 'var(--text-secondary)',
            fontSize: '0.65rem',
            letterSpacing: '0.05em',
          }}
        >
          {theme === 'dark' ? '☀ LIGHT' : '🌙 DARK'}
        </button>

        {/* Status indicator */}
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#4ade80' }} />
          <span style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: '0.6rem', color: 'var(--text-dim)' }}>
            ONLINE
          </span>
        </div>
      </div>
    </div>
  )
}
