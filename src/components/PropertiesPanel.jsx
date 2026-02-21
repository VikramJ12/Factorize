import React from 'react'
import useStore, { MACHINE_TYPES } from '../store/useStore'

export default function PropertiesPanel() {
  const { selectedMachine, placedMachines, removeMachine, rotateMachine, selectMachine } = useStore()

  const machine = placedMachines.find(m => m.id === selectedMachine)
  const def = machine ? MACHINE_TYPES[machine.type] : null

  return (
    <div
      className="flex flex-col flex-shrink-0"
      style={{
        width: 200,
        background: 'var(--bg-panel)',
        borderLeft: '1px solid var(--bg-panel-border)',
      }}
    >
      {/* Header */}
      <div className="px-3 py-2.5" style={{ borderBottom: '1px solid var(--bg-panel-border)' }}>
        <span style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '0.6rem', letterSpacing: '0.15em', color: 'var(--text-secondary)' }}>
          PROPERTIES
        </span>
      </div>

      {!machine ? (
        <div className="flex flex-col items-center justify-center flex-1 gap-3 p-4">
          <div style={{
            width: 40, height: 40,
            border: '2px dashed var(--text-dim)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ color: 'var(--text-dim)', fontSize: '1.2rem' }}>+</span>
          </div>
          <p style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: '0.6rem', color: 'var(--text-dim)', textAlign: 'center', letterSpacing: '0.05em' }}>
            SELECT AN ASSET TO VIEW PROPERTIES
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-0 overflow-y-auto">
          {/* Machine header */}
          <div className="px-3 py-3 flex items-center gap-2" style={{ borderBottom: '1px solid var(--bg-panel-border)' }}>
            <div style={{
              width: 12, height: 12,
              background: def.color,
              boxShadow: `0 0 8px ${def.color}`,
            }} />
            <span style={{ fontFamily: 'Rajdhani, sans-serif', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-primary)' }}>
              {def.label}
            </span>
          </div>

          {/* Properties list */}
          {[
            { label: 'ID', value: machine.id.slice(-6).toUpperCase() },
            { label: 'TYPE', value: machine.type.toUpperCase() },
            { label: 'GRID X', value: machine.gridX },
            { label: 'GRID Y', value: machine.gridY },
            { label: 'ROTATION', value: `${machine.rotation}°` },
            { label: 'W × D', value: `${def.gridW} × ${def.gridD}` },
            { label: 'HEIGHT', value: `${def.gridH} units` },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between items-center px-3 py-1.5"
              style={{ borderBottom: '1px solid rgba(30,36,52,0.5)' }}>
              <span style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: '0.6rem', color: 'var(--text-dim)', letterSpacing: '0.05em' }}>
                {label}
              </span>
              <span style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: '0.65rem', color: 'var(--text-secondary)' }}>
                {value}
              </span>
            </div>
          ))}

          {/* Description */}
          <div className="px-3 py-2.5" style={{ borderBottom: '1px solid var(--bg-panel-border)' }}>
            <p style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: '0.6rem', color: 'var(--text-dim)', lineHeight: 1.6 }}>
              {def.description}
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-1.5 p-3">
            <button
              onClick={() => rotateMachine(machine.id)}
              className="w-full py-1.5 text-xs tracking-widest transition-all"
              style={{
                fontFamily: 'Share Tech Mono, monospace',
                fontSize: '0.6rem',
                color: 'var(--accent)',
                border: '1px solid var(--accent-dim)',
                background: 'transparent',
                letterSpacing: '0.1em',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-glow)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              ↻ ROTATE 90°
            </button>
            <button
              onClick={() => { removeMachine(machine.id); selectMachine(null) }}
              className="w-full py-1.5 text-xs tracking-widest transition-all"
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
              ✕ DELETE
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
