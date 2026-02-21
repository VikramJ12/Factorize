/**
 * ADMIN-CONFIGURABLE RULES
 * Edit this file to change placement rules, restricted zones, spacing, and connections.
 */

// ── RESTRICTED ZONES ──────────────────────────────────────────────────────────
// Areas where no assets can be placed. Grid rectangles { id, label, x, y, w, h, color }
export const RESTRICTED_ZONES = [
  { id: 'exit-sw', label: 'EMERGENCY EXIT', x: 0,  y: 0,  w: 3, h: 3, color: '#ff3333' },
  { id: 'exit-se', label: 'EMERGENCY EXIT', x: 61, y: 0,  w: 3, h: 3, color: '#ff3333' },
  { id: 'exit-nw', label: 'EMERGENCY EXIT', x: 0,  y: 45, w: 3, h: 3, color: '#ff3333' },
  { id: 'exit-ne', label: 'EMERGENCY EXIT', x: 61, y: 45, w: 3, h: 3, color: '#ff3333' },
  { id: 'aisle-main', label: 'MAIN AISLE',   x: 0,  y: 22, w: 64, h: 4, color: '#ffaa00' },
  { id: 'substation', label: 'ELECTRICAL',   x: 56, y: 2,  w: 5,  h: 5, color: '#aa44ff' },
]

// ── MINIMUM SPACING ────────────────────────────────────────────────────────────
// Minimum grid cell gap between any two placed assets (non-connected neighbors)
export const MIN_SPACING = 1

// ── CONNECTION RULES ──────────────────────────────────────────────────────────
// Which machine types can be placed adjacent (directly touching, gap=0)
export const CONNECTION_RULES = {
  lathe:       ['conveyor', 'workstation'],
  milling:     ['conveyor', 'workstation'],
  conveyor:    ['lathe', 'milling', 'workstation', 'storage', 'conveyor'],
  storage:     ['conveyor'],
  workstation: ['conveyor', 'lathe', 'milling'],
}

// ── INCOMPATIBLE PAIRS ────────────────────────────────────────────────────────
// These pairs cannot be adjacent regardless of spacing
export const INCOMPATIBLE_PAIRS = [
  ['storage', 'milling'],  // vibration / contamination
  ['storage', 'lathe'],    // coolant splash risk
]

// ── SCALE OVERRIDES ───────────────────────────────────────────────────────────
// Tune per model. 1.0 = auto-measured scale. Adjust until model looks correct.
export const SCALE_OVERRIDES = {
  lathe:       1.0,
  milling:     0.4,
  conveyor:    1.0,
  storage:     0.35,
  workstation: 0.25,
}