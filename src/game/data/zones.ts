// Zone definitions for the game world

export type ZoneId = 'kitchen' | 'crystal' | 'grotto' | 'ember' | 'mushroom'

export interface Zone {
  id: ZoneId
  name: string
  colors: number[]      // Tile color palette
  borderColor: number   // Edge/border color
  // Adjacent zones for navigation (north, south, east, west)
  connections: {
    north?: ZoneId
    south?: ZoneId
    east?: ZoneId
    west?: ZoneId
  }
}

export const zones: Record<ZoneId, Zone> = {
  kitchen: {
    id: 'kitchen',
    name: 'Kitchen',
    colors: [0x8b7355, 0x9c8465, 0x7a6349, 0x8d7a5f, 0x7f6e52], // Brown stone/wood tones
    borderColor: 0x5a4a3a,
    connections: {
      north: 'crystal',
      south: 'mushroom',
      east: 'ember',
      west: 'grotto'
    }
  },
  crystal: {
    id: 'crystal',
    name: 'Crystal Cave',
    colors: [0x4a6a8a, 0x5a7a9a, 0x6a8aaa, 0x4a5a7a, 0x5a6a8a], // Blue crystal tones
    borderColor: 0x3a4a5a,
    connections: {
      south: 'kitchen'
    }
  },
  grotto: {
    id: 'grotto',
    name: 'Wet Grotto',
    colors: [0x3a6a5a, 0x4a7a6a, 0x5a8a7a, 0x3a5a4a, 0x4a6a5a], // Teal/water tones
    borderColor: 0x2a4a3a,
    connections: {
      east: 'kitchen'
    }
  },
  ember: {
    id: 'ember',
    name: 'Ember Pit',
    colors: [0x8a4a3a, 0x9a5a4a, 0x7a3a2a, 0x8a5a4a, 0x9a4a3a], // Red/orange fire tones
    borderColor: 0x5a2a1a,
    connections: {
      west: 'kitchen'
    }
  },
  mushroom: {
    id: 'mushroom',
    name: 'Mushroom Forest',
    colors: [0x3a4a3a, 0x4a5a4a, 0x2a3a2a, 0x3a5a3a, 0x4a4a3a], // Dark forest greens
    borderColor: 0x1a2a1a,
    connections: {
      north: 'kitchen'
    }
  }
}

// Navigation edge detection: which tiles are at zone edges
export function getEdgeDirection(gridX: number, gridY: number, gridSize: number): keyof Zone['connections'] | null {
  const lastIdx = gridSize - 1

  // Check corners first - they shouldn't trigger navigation
  const isCorner =
    (gridX === 0 && gridY === 0) ||
    (gridX === 0 && gridY === lastIdx) ||
    (gridX === lastIdx && gridY === 0) ||
    (gridX === lastIdx && gridY === lastIdx)

  if (isCorner) return null

  // Edge detection (edges excluding corners)
  if (gridY === 0 && gridX > 0 && gridX < lastIdx) return 'north'  // Top edge
  if (gridY === lastIdx && gridX > 0 && gridX < lastIdx) return 'south' // Bottom edge
  if (gridX === lastIdx && gridY > 0 && gridY < lastIdx) return 'east'  // Right edge
  if (gridX === 0 && gridY > 0 && gridY < lastIdx) return 'west'  // Left edge

  return null
}
