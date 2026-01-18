# Plan: Stonekettle Asset Generator CLI

## Goal
Bun CLI tool to generate pixel art assets using Nano Banana Pro (Gemini 3 Pro Image) API.

## CLI Design

```
bun run gen <asset-name|asset-id> [options]

Options:
  --all           Generate all assets
  --category=X    Generate all in category (ingredient, dish, ui, tile, etc.)
  --preview       Show prompt only, don't generate
  --force         Regenerate even if file exists
```

Examples:
```bash
bun run gen cave_mushroom          # Generate single asset by name
bun run gen 1                      # Generate by ID
bun run gen --category=ingredient  # Generate all ingredients
bun run gen --all                  # Generate everything
bun run gen cave_mushroom --preview # Show prompt without generating
```

## Files

```
tools/
  gen.ts           # CLI entry point
  lib/
    gemini.ts      # Gemini API wrapper
    assets.ts      # Load/query assets.json
    prompts.ts     # Load system prompt from prompts.md
```

Output: `public/assets/sprites/<category>/<name>.png`

## Dependencies

- `@google/genai` - Gemini SDK
- Native `parseArgs` from `node:util` - CLI parsing

## Env

- `GEMINI_API_KEY` - API key for Gemini
