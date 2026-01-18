// Recipe definitions for crafting

export interface Recipe {
  id: string
  name: string
  ingredients: [string, string]  // Pair of ingredient IDs (order doesn't matter)
  goldValue: number
  description?: string
}

export interface CraftResult {
  name: string
  goldValue: number
  isNewRecipe?: boolean
}

// Valid recipes - combining specific ingredient pairs produces named dishes
// With 8 ingredients, there are 28 possible unique pairs
// We define ~15-20 valid recipes, rest produce Dwarf Slop
export const recipes: Recipe[] = [
  // Crystal Cave combinations
  { id: 'salted_lichen', name: 'Salted Lichen Chips', ingredients: ['crystal_salt', 'ice_lichen'], goldValue: 8 },

  // Wet Grotto combinations
  { id: 'mossy_fish', name: 'Moss-Wrapped Fish', ingredients: ['cave_fish', 'water_moss'], goldValue: 10 },

  // Ember Pit combinations
  { id: 'spicy_root', name: 'Blazing Root Stew', ingredients: ['fire_pepper', 'ember_root'], goldValue: 9 },

  // Mushroom Forest combinations
  { id: 'truffle_shroom', name: 'Truffle Mushroom Medley', ingredients: ['cave_mushroom', 'dark_truffle'], goldValue: 12 },

  // Cross-zone recipes (more valuable!)
  { id: 'crystal_fish', name: 'Crystal-Crusted Fish', ingredients: ['crystal_salt', 'cave_fish'], goldValue: 15 },
  { id: 'ember_fish', name: 'Fire-Grilled Fish', ingredients: ['fire_pepper', 'cave_fish'], goldValue: 14 },
  { id: 'salted_mushroom', name: 'Salt-Dusted Caps', ingredients: ['crystal_salt', 'cave_mushroom'], goldValue: 11 },
  { id: 'spicy_mushroom', name: 'Pepper Mushroom Sauté', ingredients: ['fire_pepper', 'cave_mushroom'], goldValue: 13 },
  { id: 'lichen_soup', name: 'Lichen & Moss Soup', ingredients: ['ice_lichen', 'water_moss'], goldValue: 7 },
  { id: 'ember_truffle', name: 'Charred Truffle', ingredients: ['ember_root', 'dark_truffle'], goldValue: 16 },
  { id: 'frozen_pepper', name: 'Fire & Ice Bites', ingredients: ['ice_lichen', 'fire_pepper'], goldValue: 18 },
  { id: 'crystal_truffle', name: 'Crystal Truffle Delicacy', ingredients: ['crystal_salt', 'dark_truffle'], goldValue: 20 },
  { id: 'mossy_root', name: 'Swamp Root Stew', ingredients: ['water_moss', 'ember_root'], goldValue: 10 },
  { id: 'fish_truffle', name: 'Truffle-Stuffed Fish', ingredients: ['cave_fish', 'dark_truffle'], goldValue: 17 },
  { id: 'lichen_mushroom', name: 'Frost Cap Salad', ingredients: ['ice_lichen', 'cave_mushroom'], goldValue: 9 },
]

// Dwarf Slop - the result when no valid recipe is found
export const DWARF_SLOP: CraftResult = {
  name: 'Dwarf Slop',
  goldValue: 1
}

// Find a recipe by ingredient pair (order-independent)
export function findRecipe(ingredientId1: string, ingredientId2: string): Recipe | null {
  return recipes.find(recipe => {
    const [a, b] = recipe.ingredients
    return (a === ingredientId1 && b === ingredientId2) ||
           (a === ingredientId2 && b === ingredientId1)
  }) || null
}

// Get total recipe count for win condition tracking
export function getTotalRecipeCount(): number {
  return recipes.length
}

// Track discovered recipes
const discoveredRecipes: Set<string> = new Set()

// Check if a recipe is newly discovered and mark it
export function checkAndMarkDiscovery(recipeId: string): boolean {
  if (discoveredRecipes.has(recipeId)) {
    return false // Already discovered
  }
  discoveredRecipes.add(recipeId)
  return true // New discovery!
}

// Get count of discovered recipes
export function getDiscoveredCount(): number {
  return discoveredRecipes.size
}

// Check if all recipes are discovered
export function areAllRecipesDiscovered(): boolean {
  return discoveredRecipes.size >= recipes.length
}
