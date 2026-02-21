/**
 * PlacementValidator
 * Returns a validation result for placing a machine at a given grid position.
 * 
 * Result: { valid: bool, reason: string, warning: string|null }
 */
import { RESTRICTED_ZONES, MIN_SPACING, CONNECTION_RULES, INCOMPATIBLE_PAIRS } from '../config/rules'

// Check if two rectangles overlap (with optional padding)
function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh, pad = 0) {
  return ax - pad < bx + bw &&
         ax + aw + pad > bx &&
         ay - pad < by + bh &&
         ay + ah + pad > by
}

// Check if two rectangles are adjacent (touching within gap cells)
function rectsAdjacent(ax, ay, aw, ah, bx, by, bw, bh, gap = 0) {
  const horizontalOverlap = ax - gap <= bx + bw && ax + aw + gap >= bx
  const verticalOverlap   = ay - gap <= by + bh && ay + ah + gap >= by
  const touching = rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh, gap + 0.5)
  return touching && !rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh, -0.5)
}

export function validate(newType, newX, newY, newW, newD, placedMachines, getSize) {
  // 1. Check grid bounds
  if (newX < 0 || newY < 0 || newX + newW > 64 || newY + newD > 48) {
    return { valid: false, reason: 'OUT OF BOUNDS', warning: null }
  }

  // 2. Check restricted zones
  for (const zone of RESTRICTED_ZONES) {
    if (rectsOverlap(newX, newY, newW, newD, zone.x, zone.y, zone.w, zone.h)) {
      return { valid: false, reason: `RESTRICTED: ${zone.label}`, warning: null }
    }
  }

  // 3. Check collisions and spacing with placed machines
  for (const m of placedMachines) {
    const { gridW, gridD } = getSize(m.type)
    const [mW, mD] = m.rotation % 180 === 90 ? [gridD, gridW] : [gridW, gridD]

    // Direct collision
    if (rectsOverlap(newX, newY, newW, newD, m.gridX, m.gridY, mW, mD)) {
      return { valid: false, reason: 'COLLISION', warning: null }
    }

    // Check if adjacent (gap = 0 = touching)
    const adjacent = rectsAdjacent(newX, newY, newW, newD, m.gridX, m.gridY, mW, mD)

    if (adjacent) {
      // Check incompatible pairs
      const incompatible = INCOMPATIBLE_PAIRS.some(pair =>
        (pair[0] === newType && pair[1] === m.type) ||
        (pair[1] === newType && pair[0] === m.type)
      )
      if (incompatible) {
        return { valid: false, reason: `INCOMPATIBLE: ${newType.toUpperCase()} ↔ ${m.type.toUpperCase()}`, warning: null }
      }

      // Check connection rules — adjacent is fine if they can connect
      const canConnect = CONNECTION_RULES[newType]?.includes(m.type)
      if (!canConnect) {
        // They're adjacent but can't connect — enforce spacing
        return { valid: false, reason: `NO CONNECTION: ${newType.toUpperCase()} ↔ ${m.type.toUpperCase()} NEED ${MIN_SPACING} CELL GAP`, warning: null }
      }
    }

    // Check minimum spacing for non-adjacent machines
    if (!adjacent) {
      const tooClose = rectsOverlap(newX, newY, newW, newD, m.gridX, m.gridY, mW, mD, MIN_SPACING) &&
                       !rectsOverlap(newX, newY, newW, newD, m.gridX, m.gridY, mW, mD)
      if (tooClose) {
        // Only warn, don't block — spacing issue but not a connection issue
        // Actually enforce if they can't connect
        const canConnect = CONNECTION_RULES[newType]?.includes(m.type)
        if (!canConnect) {
          return { valid: false, reason: `MIN SPACING: ${MIN_SPACING} CELL GAP REQUIRED`, warning: null }
        }
        return { valid: true, reason: null, warning: 'CLOSE SPACING — ENSURE ACCESS CLEARANCE' }
      }
    }
  }

  return { valid: true, reason: null, warning: null }
}

// Get color for ghost preview based on validation result
export function getPlacementColor(result) {
  if (!result.valid) return { fill: 'rgba(255,40,40,0.22)', stroke: '#ff2828' }
  if (result.warning) return { fill: 'rgba(255,170,0,0.22)', stroke: '#ffaa00' }
  return { fill: null, stroke: null } // use machine color
}