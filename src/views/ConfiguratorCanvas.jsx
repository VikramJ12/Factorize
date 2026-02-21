import React, { useRef, useState, useEffect, useCallback } from 'react'
import { Stage, Layer, Rect, Text, Line, Group } from 'react-konva'
import useStore, { MACHINE_TYPES, GRID_UNIT } from '../store/useStore'
import { RESTRICTED_ZONES } from '../config/rules'
import { validate, getPlacementColor } from '../services/PlacementValidator'

const CELL = 28
const GRID_W = 64
const GRID_H = 48

export default function ConfiguratorCanvas() {
  const containerRef = useRef(null)
  const [size, setSize] = useState({ w: 800, h: 600 })
  const [offset, setOffset] = useState({ x: 40, y: 40 })
  const [hoverCell, setHoverCell] = useState(null)
  const [isPanning, setIsPanning] = useState(false)
  const [panStart, setPanStart] = useState(null)
  const [scale, setScale] = useState(1)
  const [validationResult, setValidationResult] = useState({ valid: true, reason: null, warning: null })
  const {
    activeTool, placedMachines, placeMachine, selectMachine,
    selectedMachine, measuredSizes, theme,
  } = useStore()

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const getSize = useCallback((type) => {
    const s = measuredSizes[type]
    if (s) return { gridW: s.gridW, gridD: s.gridD }
    const d = MACHINE_TYPES[type]
    return { gridW: d.gridW, gridD: d.gridD }
  }, [measuredSizes])

  const snapToGrid = (px, py) => ({
    gx: Math.floor((px - offset.x) / (CELL * scale)),
    gy: Math.floor((py - offset.y) / (CELL * scale)),
  })

  const cs = CELL * scale
  const isDark = theme === 'dark'
  const gridMinor = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)'
  const gridMajor = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.12)'
  const floorColor = isDark ? '#141414' : '#f4f5f7'

  const handleMouseMove = (e) => {
    const pos = e.target.getStage().getPointerPosition()
    if (isPanning && panStart) {
      setOffset(o => ({ x: o.x + pos.x - panStart.x, y: o.y + pos.y - panStart.y }))
      setPanStart(pos)
      return
    }
    const cell = snapToGrid(pos.x, pos.y)
    setHoverCell(cell)

    if (activeTool) {
      const { gridW, gridD } = getSize(activeTool)
      const result = validate(activeTool, cell.gx, cell.gy, gridW, gridD, placedMachines, getSize)
      setValidationResult(result)
    }
  }

  const handleMouseDown = (e) => {
    if (e.evt.button === 1 || (e.evt.button === 0 && !activeTool)) {
      setIsPanning(true)
      setPanStart(e.target.getStage().getPointerPosition())
    }
  }

  const handleMouseUp = (e) => {
    if (isPanning) { setIsPanning(false); setPanStart(null); return }
    if (!activeTool || !hoverCell) return
    const { gridW, gridD } = getSize(activeTool)
    const { gx, gy } = hoverCell
    const result = validate(activeTool, gx, gy, gridW, gridD, placedMachines, getSize)
    if (result.valid) placeMachine(activeTool, gx, gy)
  }

  const handleWheel = (e) => {
    e.evt.preventDefault()
    const by = 1.08
    setScale(s => e.evt.deltaY < 0 ? Math.min(s * by, 3) : Math.max(s / by, 0.25))
  }

  // Status message
  const statusMsg = activeTool
    ? validationResult?.reason
      ? `✕ ${validationResult.reason}`
      : validationResult?.warning
        ? `⚠ ${validationResult.warning}`
        : `PLACING: ${MACHINE_TYPES[activeTool].label.toUpperCase()} — CLICK TO PLACE`
    : 'SELECT ASSET → CLICK TO PLACE · DRAG TO PAN · SCROLL TO ZOOM'

  const statusColor = activeTool
    ? validationResult?.reason ? '#ff4444'
      : validationResult?.warning ? '#ffaa00'
      : 'var(--text-secondary)'
    : 'var(--text-secondary)'

  return (
    <div ref={containerRef} className="flex-1 relative overflow-hidden"
      style={{ background: 'var(--bg-primary)', cursor: activeTool ? 'crosshair' : isPanning ? 'grabbing' : 'default' }}>

      {/* Status bar */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 px-4 py-2"
        style={{
          background: 'var(--bg-panel)', border: `1px solid ${validationResult?.reason ? '#ff4444' : validationResult?.warning ? '#ffaa00' : 'var(--bg-panel-border)'}`,
          fontFamily: 'Share Tech Mono, monospace', fontSize: '0.72rem',
          color: statusColor, letterSpacing: '0.07em', pointerEvents: 'none',
          transition: 'border-color 0.15s, color 0.15s',
        }}>
        {statusMsg}
      </div>

      {/* Legend */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-1 p-2"
        style={{ background: 'var(--bg-panel)', border: '1px solid var(--bg-panel-border)' }}>
        {[
          { color: '#ff333355', border: '#ff3333', label: 'RESTRICTED' },
          { color: '#ffaa0033', border: '#ffaa00', label: 'AISLE / ZONE' },
          { color: '#aa44ff33', border: '#aa44ff', label: 'ELECTRICAL' },
        ].map(({ color, border, label }) => (
          <div key={label} className="flex items-center gap-2">
            <div style={{ width: 12, height: 12, background: color, border: `1px solid ${border}` }} />
            <span style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: '0.62rem', color: 'var(--text-dim)' }}>{label}</span>
          </div>
        ))}
      </div>

      {/* Floor info */}
      <div className="absolute bottom-3 left-3 z-10 px-3 py-1.5"
        style={{
          background: 'var(--bg-panel)', border: '1px solid var(--bg-panel-border)',
          fontFamily: 'Share Tech Mono, monospace', fontSize: '0.68rem', color: 'var(--text-dim)',
        }}>
        {GRID_W}×{GRID_H} CELLS · 1 CELL = {GRID_UNIT}m · {GRID_W * GRID_UNIT}m × {GRID_H * GRID_UNIT}m
      </div>

      {/* Zoom */}
      <div className="absolute bottom-3 right-3 z-10 px-3 py-1.5"
        style={{
          background: 'var(--bg-panel)', border: '1px solid var(--bg-panel-border)',
          fontFamily: 'Share Tech Mono, monospace', fontSize: '0.68rem', color: 'var(--text-dim)',
        }}>
        {Math.round(scale * 100)}%
      </div>

      <Stage width={size.w} height={size.h}
        onMouseMove={handleMouseMove} onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp} onWheel={handleWheel}
        onContextMenu={e => e.evt.preventDefault()}>

        {/* Floor + grid */}
        <Layer>
          <Rect x={offset.x} y={offset.y} width={GRID_W * cs} height={GRID_H * cs} fill={floorColor} />

          {Array.from({ length: GRID_W + 1 }, (_, i) => (
            <Line key={`v${i}`}
              points={[offset.x + i*cs, offset.y, offset.x + i*cs, offset.y + GRID_H*cs]}
              stroke={i % 8 === 0 ? gridMajor : gridMinor}
              strokeWidth={i % 8 === 0 ? 1 : 0.5} />
          ))}
          {Array.from({ length: GRID_H + 1 }, (_, i) => (
            <Line key={`h${i}`}
              points={[offset.x, offset.y + i*cs, offset.x + GRID_W*cs, offset.y + i*cs]}
              stroke={i % 8 === 0 ? gridMajor : gridMinor}
              strokeWidth={i % 8 === 0 ? 1 : 0.5} />
          ))}

          {/* Safety border */}
          <Rect x={offset.x} y={offset.y} width={GRID_W*cs} height={GRID_H*cs}
            stroke="rgba(255,220,0,0.45)" strokeWidth={3} fill="transparent" />
        </Layer>

        {/* Restricted zones */}
        <Layer>
          {RESTRICTED_ZONES.map(zone => {
            const zx = offset.x + zone.x * cs
            const zy = offset.y + zone.y * cs
            const zw = zone.w * cs
            const zh = zone.h * cs
            const col = zone.color || '#ff3333'
            return (
              <Group key={zone.id}>
                {/* Fill */}
                <Rect x={zx} y={zy} width={zw} height={zh} fill={col + '22'} />
                {/* Hatch lines */}
                {Array.from({ length: Math.ceil((zw + zh) / 10) }, (_, i) => {
                  const d = i * 10
                  return (
                    <Line key={i}
                      points={[zx + Math.max(0, d - zh), zy + Math.min(d, zh),
                               zx + Math.min(d, zw), zy + Math.max(0, d - zw)]}
                      stroke={col + '55'} strokeWidth={1} />
                  )
                })}
                {/* Border */}
                <Rect x={zx} y={zy} width={zw} height={zh}
                  stroke={col} strokeWidth={1.5} fill="transparent" dash={[4, 3]} />
                {/* Label */}
                {zw > cs * 1.5 && zh > cs * 0.8 && (
                  <Text x={zx + 3} y={zy + zh/2 - 5} width={zw - 6}
                    text={zone.label} fontSize={Math.max(7, Math.min(cs * 0.22, 9))}
                    fontFamily="Share Tech Mono, monospace"
                    fill={col} align="center" />
                )}
              </Group>
            )
          })}
        </Layer>

        {/* Placed machines */}
        <Layer>
          {placedMachines.map(m => {
            const def = MACHINE_TYPES[m.type]
            const { gridW, gridD } = getSize(m.type)
            const [rW, rD] = m.rotation % 180 === 90 ? [gridD, gridW] : [gridW, gridD]
            const px = offset.x + m.gridX * cs
            const py = offset.y + m.gridY * cs
            const w = rW * cs, d = rD * cs
            const isSelected = selectedMachine === m.id
            return (
              <Group key={m.id} onClick={() => selectMachine(isSelected ? null : m.id)}>
                <Rect x={px+2} y={py+2} width={w} height={d} fill="rgba(0,0,0,0.22)" cornerRadius={1} />
                <Rect x={px} y={py} width={w} height={d}
                  fill={def.color + '1f'}
                  stroke={isSelected ? '#ffffff' : def.color}
                  strokeWidth={isSelected ? 2 : 1} cornerRadius={1} />
                <Rect x={px} y={py} width={w} height={Math.min(cs * 0.35, d * 0.28)}
                  fill={def.color + 'bb'} cornerRadius={[1,1,0,0]} />
                <Text x={px+3} y={py + d/2 - 8} width={w-6}
                  text={def.label.toUpperCase()}
                  fontSize={Math.max(8, Math.min(cs * 0.24, 11))}
                  fontFamily="Share Tech Mono, monospace"
                  fill={isSelected ? '#fff' : 'rgba(255,255,255,0.75)'}
                  align="center" />
                <Text x={px+3} y={py + d - cs * 0.28} width={w-6}
                  text={`${rW}×${rD}`}
                  fontSize={Math.max(7, Math.min(cs * 0.2, 9))}
                  fontFamily="Share Tech Mono, monospace"
                  fill="rgba(255,255,255,0.3)" align="center" />
              </Group>
            )
          })}
        </Layer>

        {/* Ghost preview */}
        {activeTool && hoverCell && (() => {
          const def = MACHINE_TYPES[activeTool]
          const { gridW, gridD } = getSize(activeTool)
          const { gx, gy } = hoverCell
          const colors = getPlacementColor(validationResult || { valid: true, reason: null, warning: null })
          const fill = colors.fill || def.color + '30'
          const stroke = colors.stroke || def.color
          return (
            <Layer>
              <Rect
                x={offset.x + gx * cs} y={offset.y + gy * cs}
                width={gridW * cs} height={gridD * cs}
                fill={fill} stroke={stroke}
                strokeWidth={1.5} dash={[5, 3]} cornerRadius={1} />
            </Layer>
          )
        })()}
      </Stage>
    </div>
  )
}