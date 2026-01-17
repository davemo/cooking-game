# Stonekettle - Implementation Plan

A dwarven foraging & cooking game focused on recipe discovery.

## Tech Stack
- **Runtime:** Bun.js
- **Language:** TypeScript
- **Rendering:** Three.js (OrthographicCamera for isometric 2D)
- **Build:** Bun's built-in bundler or Vite
- **Art:** Pixel art (AI-generated with nano-banana pro)

---

## Game Design Summary

### Core Loop
```
FORAGE (click to gather ingredients)
    ↓
COOK (combine 2 ingredients)
    ↓
DISCOVER (new recipe or slop)
    ↓
REPEAT (recipe book fills up = win)
```

### Ingredients (6 total)
| Ingredient | Map Location | Flavor |
|------------|--------------|--------|
| Cave Mushroom | Dark zone | Earthy |
| Stone Root | Rocky zone | Hearty |
| Ember Moss | Fire zone | Spicy |
| Crystal Berry | Crystal zone | Sweet |
| Dew Lichen | Water zone | Fresh |
| Iron Herb | Ore zone | Metallic |

### Recipe System
- 2-ingredient combinations only
- 6 × 6 = 36 possible combos
- ~15-20 valid recipes → named dishes with gold values
- Invalid combos → "Dwarf Slop" (1 gold, no punishment)
- Win condition: Discover all recipes

### Map Design
Single isometric screen with distinct zones:
```
      [Crystal Cave]
           |
[Wet Grotto]—[Kitchen]—[Ember Pit]
           |
      [Mushroom Forest]
```
- Click zone to travel (simple fade transition)
- Each zone has 3-4 gathering nodes
- Nodes refresh each "day" (or always available for simplicity)

---

## Project Structure

```
stinkybeard/
├── src/
│   ├── main.ts              # Entry point, Three.js setup
│   ├── game/
│   │   ├── Game.ts          # Main game class, state machine
│   │   ├── scenes/
│   │   │   ├── ForageScene.ts   # Isometric map, gathering
│   │   │   └── KitchenScene.ts  # Crafting UI overlay
│   │   ├── systems/
│   │   │   ├── Inventory.ts     # Player inventory (max 8 items)
│   │   │   ├── RecipeBook.ts    # Recipe definitions, discovery state
│   │   │   └── Crafting.ts      # Combine logic
│   │   └── data/
│   │       ├── ingredients.ts   # Ingredient definitions
│   │       └── recipes.ts       # Recipe definitions
│   ├── engine/
│   │   ├── IsometricCamera.ts   # Orthographic + iso projection
│   │   ├── SpriteFactory.ts     # Create Three.js sprites from textures
│   │   ├── InputManager.ts      # Mouse click → world coords
│   │   └── SceneManager.ts      # Scene transitions
│   └── ui/
│       ├── InventoryUI.ts       # HTML/CSS inventory bar
│       ├── RecipeBookUI.ts      # Recipe book panel
│       └── CraftingUI.ts        # 2-slot crafting grid
├── public/
│   └── assets/
│       ├── sprites/             # Ingredient sprites, tiles, dwarf
│       └── ui/                  # UI elements
├── index.html
├── package.json
└── tsconfig.json
```

---

## Implementation Phases

### Phase 1: Project Setup & Rendering (Day 1)
- [ ] Initialize Bun project with TypeScript
- [ ] Set up Three.js with OrthographicCamera
- [ ] Create isometric coordinate helpers (world ↔ screen)
- [ ] Render a test grid of placeholder sprites
- [ ] Implement click detection with Raycaster

### Phase 2: Foraging Scene (Day 2)
- [ ] Create zone map data structure
- [ ] Render ingredient nodes as sprites
- [ ] Implement click-to-gather (node → inventory)
- [ ] Add zone navigation (click edge to move between zones)
- [ ] Basic inventory system (array, max 8 items)

### Phase 3: Kitchen & Crafting (Day 3)
- [ ] Create kitchen scene/overlay
- [ ] Build 2-slot crafting UI (HTML/CSS)
- [ ] Implement drag-drop or click-to-place ingredients
- [ ] Create recipe lookup system
- [ ] Handle combine action → result or slop

### Phase 4: Recipe Discovery System (Day 4)
- [ ] Define all recipes in data file
- [ ] Track discovered vs undiscovered recipes
- [ ] "New Recipe!" feedback on first discovery
- [ ] Recipe book UI showing discovered recipes
- [ ] Win condition check (all recipes found)

### Phase 5: Polish & Art (Day 5-6)
- [ ] Generate pixel art sprites (AI)
- [ ] Replace placeholder sprites
- [ ] Add basic sound effects (optional)
- [ ] Juice: screen shake on discovery, particles
- [ ] Title screen, win screen

### Phase 6: Ship (Day 7)
- [ ] Build for production
- [ ] Deploy to itch.io or Netlify
- [ ] Write itch.io page description
- [ ] Test in multiple browsers

---

## Key Technical Decisions

### Isometric Projection
```typescript
const TILE_WIDTH = 64;
const TILE_HEIGHT = 32;

function worldToScreen(x: number, y: number): { x: number; y: number } {
  return {
    x: (x - y) * (TILE_WIDTH / 2),
    y: (x + y) * (TILE_HEIGHT / 2)
  };
}

function screenToWorld(sx: number, sy: number): { x: number; y: number } {
  return {
    x: (sx / (TILE_WIDTH / 2) + sy / (TILE_HEIGHT / 2)) / 2,
    y: (sy / (TILE_HEIGHT / 2) - sx / (TILE_WIDTH / 2)) / 2
  };
}
```

### Three.js Sprite Setup
```typescript
const camera = new THREE.OrthographicCamera(
  -width / 2, width / 2,
  height / 2, -height / 2,
  0.1, 1000
);
camera.position.z = 10;

// Sprites are planes facing camera
function createSprite(texture: THREE.Texture): THREE.Sprite {
  const material = new THREE.SpriteMaterial({ map: texture });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(TILE_WIDTH, TILE_HEIGHT, 1);
  return sprite;
}
```

### Recipe Data Structure
```typescript
interface Recipe {
  id: string;
  name: string;
  ingredients: [IngredientId, IngredientId];
  goldValue: number;
  description: string;
}

// Lookup by sorted ingredient pair
const recipeMap = new Map<string, Recipe>();

function getRecipeKey(a: IngredientId, b: IngredientId): string {
  return [a, b].sort().join('+');
}
```

### UI Approach
Use HTML/CSS overlays for UI (inventory, crafting, recipe book) rather than rendering UI in Three.js. This is faster to build and easier to style.

---

## Scope Cuts (If Running Behind)

1. **Cut zone transitions** → Single gathering screen with all ingredients
2. **Cut day/night cycle** → Infinite foraging
3. **Cut recipe book UI** → Just show "X/20 discovered" counter
4. **Cut animations** → Static sprites only
5. **Cut sound** → Ship silent, add audio post-launch

---

## Verification Plan

### Manual Testing
1. Can gather all 6 ingredient types
2. Crafting produces correct recipe or slop
3. Recipe book tracks discoveries correctly
4. Win screen appears when all recipes found
5. Works in Chrome, Firefox, Safari

### Performance Check
- Stable 60fps with all sprites visible
- No memory leaks over extended play

---

## Assets Needed

### Sprites (pixel art, ~32x32 or 64x64)
- 6 ingredient icons
- 6 ingredient nodes (in-world, gatherable)
- Ground tiles (5-6 zone variants)
- Dwarf character (optional, could be cursor only)
- Kitchen background
- Recipe result icons (15-20 dishes)

### UI Elements
- Inventory slot frame
- Crafting slot frame
- Recipe book background
- Buttons (combine, close, etc.)

---

## Commands

```bash
# Setup
bun init
bun add three @types/three

# Dev
bun run dev

# Build
bun build ./src/main.ts --outdir ./dist

# Deploy (example with Netlify)
netlify deploy --prod --dir=dist
```
