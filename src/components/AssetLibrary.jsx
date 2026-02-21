import React from 'react'
import useStore, { MACHINE_TYPES } from '../store/useStore'

const Tooltip = ({ text, children }) => {
  const [show, setShow] = React.useState(false)
  return (
    <div className="relative" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      {children}
      {show && (
        <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 z-50 pointer-events-none"
          style={{ whiteSpace: 'nowrap' }}>
          <div style={{
            background: 'var(--bg-primary)',
            border: '1px solid var(--accent)',
            padding: '4px 10px',
            fontSize: '0.7rem',
            fontFamily: 'Share Tech Mono, monospace',
            color: 'var(--accent)',
            letterSpacing: '0.05em',
          }}>
            {text}
          </div>
        </div>
      )}
    </div>
  )
}

export default function AssetLibrary() {
  const { activeTool, setActiveTool, placedMachines, clearLayout } = useStore()

  return (
    <div
      className="flex flex-col flex-shrink-0 overflow-y-auto"
      style={{
        width: 200,
        background: 'var(--bg-panel)',
        borderRight: '1px solid var(--bg-panel-border)',
      }}
    >
      {/* Header */}
      <div className="px-3 py-2.5 flex items-center gap-2" style={{ borderBottom: '1px solid var(--bg-panel-border)' }}>
        <span style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '0.6rem', letterSpacing: '0.15em', color: 'var(--text-secondary)' }}>
          ASSET LIBRARY
        </span>
      </div>

      {/* Category */}
      <div className="px-3 py-2" style={{ borderBottom: '1px solid var(--bg-panel-border)' }}>
        <span style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: '0.6rem', color: 'var(--accent)', letterSpacing: '0.1em' }}>
          — MACHINES
        </span>
      </div>

      {/* Asset list */}
      <div className="flex flex-col gap-0.5 p-2">
        {Object.values(MACHINE_TYPES).map(machine => (
          <Tooltip key={machine.id} text={`${machine.gridW}×${machine.gridD} grid · ${machine.description}`}>
            <button
              onClick={() => setActiveTool(activeTool === machine.id ? null : machine.id)}
              className="w-full flex items-center gap-2.5 px-2 py-2 text-left transition-all duration-150"
              style={{
                background: activeTool === machine.id ? 'var(--accent-glow)' : 'transparent',
                border: activeTool === machine.id
                  ? '1px solid var(--accent)'
                  : '1px solid transparent',
                borderRadius: '2px',
              }}
            >
              {/* Color swatch */}
              <div style={{
                width: 10,
                height: 10,
                background: machine.color,
                flexShrink: 0,
                boxShadow: activeTool === machine.id ? `0 0 8px ${machine.color}` : 'none',
              }} />
              <div>
                <div style={{
                  fontFamily: 'Rajdhani, sans-serif',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: activeTool === machine.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                  letterSpacing: '0.05em',
                }}>
                  {machine.label}
                </div>
                <div style={{
                  fontFamily: 'Share Tech Mono, monospace',
                  fontSize: '0.55rem',
                  color: 'var(--text-dim)',
                }}>
                  {machine.gridW}×{machine.gridD} GRID
                </div>
              </div>
            </button>
          </Tooltip>
        ))}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Footer stats */}
      <div className="px-3 py-3" style={{ borderTop: '1px solid var(--bg-panel-border)' }}>
        <div style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: '0.6rem', color: 'var(--text-dim)' }}>
          PLACED: <span style={{ color: 'var(--accent)' }}>{placedMachines.length}</span>
        </div>
        <button
          onClick={clearLayout}
          className="mt-2 w-full py-1 text-xs tracking-widest transition-all"
          style={{
            fontFamily: 'Share Tech Mono, monospace',
            fontSize: '0.6rem',
            color: 'var(--accent-orange)',
            border: '1px solid rgba(255,107,0,0.3)',
            background: 'transparent',
            letterSpacing: '0.1em',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,107,0,0.1)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          CLEAR LAYOUT
        </button>
      </div>
    </div>
  )
}
