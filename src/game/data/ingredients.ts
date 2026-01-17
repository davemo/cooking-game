// Ingredient definitions for the game

export interface Ingredient {
  id: string
  name: string
  color: number      // Display color for sprite
  zone: string       // Which zone this spawns in
}

// 6 core ingredients spread across 4 foraging zones
export const ingredients: Ingredient[] = [
  // Crystal Cave ingredients
  { id: 'crystal_salt', name: 'Crystal Salt', color: 0x88ccff, zone: 'crystal' },
  { id: 'ice_lichen', name: 'Ice Lichen', color: 0xaaddff, zone: 'crystal' },

  // Wet Grotto ingredients
  { id: 'cave_fish', name: 'Cave Fish', color: 0x66aaaa, zone: 'grotto' },
  { id: 'water_moss', name: 'Water Moss', color: 0x55aa77, zone: 'grotto' },

  // Ember Pit ingredients
  { id: 'fire_pepper', name: 'Fire Pepper', color: 0xff6644, zone: 'ember' },
  { id: 'ember_root', name: 'Ember Root', color: 0xdd8844, zone: 'ember' },

  // Mushroom Forest ingredients
  { id: 'cave_mushroom', name: 'Cave Mushroom', color: 0x996655, zone: 'mushroom' },
  { id: 'dark_truffle', name: 'Dark Truffle', color: 0x554433, zone: 'mushroom' }
]

// Get ingredients for a specific zone
export function getZoneIngredients(zoneId: string): Ingredient[] {
  return ingredients.filter(ing => ing.zone === zoneId)
}

// Generate random spawn positions for ingredients (avoiding edges)
export function generateIngredientSpawns(zoneId: string, gridSize: number): { ingredient: Ingredient, gridX: number, gridY: number }[] {
  const zoneIngredients = getZoneIngredients(zoneId)
  if (zoneIngredients.length === 0) return []

  const spawns: { ingredient: Ingredient, gridX: number, gridY: number }[] = []
  const usedPositions = new Set<string>()

  // Spawn 3-4 nodes per zone (use zone name hash to get consistent count)
  const nodeCount = 3 + (zoneId.charCodeAt(0) % 2) // 3 or 4 based on zone

  for (let i = 0; i < nodeCount; i++) {
    // Pick random ingredient from zone's available ingredients
    const ingredient = zoneIngredients[i % zoneIngredients.length]

    // Find valid position (not on edges, not already used)
    let attempts = 0
    let gridX: number, gridY: number
    do {
      // Avoid edges (1 to gridSize-2 range)
      gridX = 1 + Math.floor(Math.random() * (gridSize - 2))
      gridY = 1 + Math.floor(Math.random() * (gridSize - 2))
      attempts++
    } while (usedPositions.has(`${gridX},${gridY}`) && attempts < 20)

    if (attempts < 20) {
      usedPositions.add(`${gridX},${gridY}`)
      spawns.push({ ingredient, gridX, gridY })
    }
  }

  return spawns
}
