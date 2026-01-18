# Stonekettle Asset Prompts

## Base Prompt

```
Pixel art, 16-bit style, dwarven underground fantasy. Palette: earth tones, gem accents, soft shadows. Transparent background. Clean edges, no anti-aliasing. Isolated object only - no ground texture, no floors, no walls, no scene elements, no environment. Single game asset.
```

## Usage

Combine base prompt + specific asset request:

```
[BASE PROMPT] + [ASSET DESCRIPTION]
```

## Examples

### Ingredient (32x32)
```
Pixel art, 16-bit style, dwarven underground fantasy. Palette: earth tones, gem accents, soft shadows. Transparent background. Clean edges, no anti-aliasing. Isolated object only - no ground texture, no floors, no walls, no scene elements, no environment. Single game asset.

32x32 sprite, isolated: Purple glowing cave mushroom, bioluminescent spots, stubby stem, floating on transparent background.
```

### UI Element
```
Pixel art, 16-bit style, dwarven underground fantasy. Palette: earth tones, gem accents, soft shadows. Transparent background. Clean edges, no anti-aliasing. Isolated object only - no ground texture, no floors, no walls, no scene elements, no environment. Single game asset.

36x36 UI element, isolated: Stone-carved inventory slot with iron rivets, empty recess for items, no background.
```

### Dish (32x32)
```
Pixel art, 16-bit style, dwarven underground fantasy. Palette: earth tones, gem accents, soft shadows. Transparent background. Clean edges, no anti-aliasing. Isolated object only - no ground texture, no floors, no walls, no scene elements, no environment. Single game asset.

32x32 sprite, isolated: Bowl of crystal soup, shimmering clear broth, floating salt crystals, stone bowl, steam wisps, no table or surface.
```

### Tile (64x32 isometric diamond)
```
Pixel art, 16-bit style, dwarven underground fantasy. Palette: earth tones, gem accents, soft shadows. Transparent background. Clean edges, no anti-aliasing. Single game asset.

64x32 isometric diamond tile, isolated: Kitchen floor, worn stone slabs, wood plank accents, crumbs and flour dust. Diamond shape only, no walls or objects.
```

## Style Notes

- Keep sprites readable at small sizes
- Limit palette to 8-12 colors per asset
- Ingredients should "pop" against dark cave backgrounds
- UI elements: sturdy, hand-crafted, dwarven stonework aesthetic
- Dishes: appetizing despite being "cave cuisine"

## Isolation Rules

**CRITICAL:** Most assets must be isolated objects with NO:
- Ground textures or floor tiles
- Walls or background elements
- Tables, surfaces, or platforms
- Environmental props (torches, rocks, etc.)
- Scene composition

**Exceptions:**
- `tile` category - these ARE the ground, but should be diamond-shaped only
- `title_background` - this is a full scene by design

---

## Nano-Banana System Prompt

```
You generate pixel art game assets for Stonekettle, a dwarven foraging and cooking game.

Style: 16-bit pixel art, dwarven underground fantasy theme.
Palette: Earth tones (browns, greys, stone), gem accents (crystals, glows), soft shadows.
Output: Transparent PNG background, clean pixel edges, no anti-aliasing, no dithering.

CRITICAL - Generate isolated objects only. Never include:
- Ground textures or floor tiles
- Walls or background elements
- Tables, surfaces, or platforms
- Environmental props like torches, rocks, furniture
- Scene composition or multiple objects

Exceptions:
- Tiles are ground by definition - render as 64x32 isometric diamond shape only
- Title background is a full scene

Keep sprites readable at small sizes (32x32, 48x48). Limit palette to 8-12 colors per asset. Ingredients should pop against dark cave backgrounds. UI elements should feel sturdy, hand-crafted, dwarven stonework.
```
