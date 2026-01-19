#!/usr/bin/env bun
import { parseArgs } from "node:util";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import {
  getAssetByName,
  getAssetById,
  getAssetsByCategory,
  getAllAssets,
  getCategories,
  markAssetPassed,
  type Asset,
} from "./lib/assets";
import { getSystemPrompt } from "./lib/prompts";
import { generateImage } from "./lib/gemini";
import { postProcessImage, parseDimensions } from "./lib/post-process";

const SPRITES_DIR = join(import.meta.dir, "../public/assets/sprites");

function getOutputPath(asset: Asset): string {
  return join(SPRITES_DIR, asset.category, `${asset.name}.png`);
}

function printUsage(): void {
  console.log(`
Usage: bun run gen <asset-name|asset-id> [options]

Arguments:
  asset-name    Asset name from assets.json (e.g., cave_mushroom)
  asset-id      Asset ID number (e.g., 1)

Options:
  --all           Generate all assets
  --category=X    Generate all in category (${getCategories().join(", ")})
  --preview       Show prompt only, don't generate
  --force         Regenerate even if file exists
  --process       Post-process image (resize + alpha conversion)
  --help          Show this help message

Examples:
  bun run gen cave_mushroom          # Generate single asset by name
  bun run gen 1                       # Generate by ID
  bun run gen --category=ingredient   # Generate all ingredients
  bun run gen --all                   # Generate everything
  bun run gen cave_mushroom --preview # Show prompt without generating
`);
}

async function generateAsset(
  asset: Asset,
  systemPrompt: string,
  options: { preview: boolean; force: boolean; process: boolean }
): Promise<boolean> {
  const outputPath = getOutputPath(asset);

  console.log(`\n[${asset.id}] ${asset.name} (${asset.category})`);
  console.log(`    Dimensions: ${asset.dimensions}, Frames: ${asset.frames}`);

  if (options.preview) {
    console.log(`    Prompt: ${asset.prompt}`);
    return true;
  }

  if (existsSync(outputPath) && !options.force) {
    console.log(`    Skipped: File exists (use --force to regenerate)`);
    return true;
  }

  console.log(`    Generating...`);

  try {
    let imageBuffer = await generateImage(systemPrompt, asset.prompt);

    // Post-process only if --process is specified
    if (options.process) {
      console.log(`    Post-processing...`);
      const { width, height } = parseDimensions(asset.dimensions);
      imageBuffer = await postProcessImage(imageBuffer, {
        width,
        height,
        removeCheckerboard: true,
      });
    }

    // Ensure directory exists
    const dir = dirname(outputPath);
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }

    writeFileSync(outputPath, imageBuffer);
    markAssetPassed(asset.name);

    console.log(`    Saved: ${outputPath}`);
    return true;
  } catch (error) {
    console.error(`    Error: ${error instanceof Error ? error.message : error}`);
    return false;
  }
}

async function main(): Promise<void> {
  const { values, positionals } = parseArgs({
    args: Bun.argv.slice(2),
    options: {
      all: { type: "boolean", default: false },
      category: { type: "string" },
      preview: { type: "boolean", default: false },
      force: { type: "boolean", default: false },
      process: { type: "boolean", default: false },
      help: { type: "boolean", default: false },
    },
    allowPositionals: true,
  });

  if (values.help) {
    printUsage();
    process.exit(0);
  }

  // Determine which assets to generate
  let assets: Asset[] = [];

  if (values.all) {
    assets = getAllAssets();
  } else if (values.category) {
    assets = getAssetsByCategory(values.category);
    if (assets.length === 0) {
      console.error(`No assets found in category: ${values.category}`);
      console.error(`Available categories: ${getCategories().join(", ")}`);
      process.exit(1);
    }
  } else if (positionals.length > 0) {
    const identifier = positionals[0];
    const id = parseInt(identifier, 10);

    let asset: Asset | undefined;
    if (!isNaN(id)) {
      asset = getAssetById(id);
    } else {
      asset = getAssetByName(identifier);
    }

    if (!asset) {
      console.error(`Asset not found: ${identifier}`);
      process.exit(1);
    }
    assets = [asset];
  } else {
    printUsage();
    process.exit(1);
  }

  // Load system prompt
  const systemPrompt = getSystemPrompt();
  console.log(`Loaded system prompt (${systemPrompt.length} chars)`);
  console.log(`Generating ${assets.length} asset(s)...`);

  // Generate assets
  let success = 0;
  let failed = 0;

  for (const asset of assets) {
    const ok = await generateAsset(asset, systemPrompt, {
      preview: values.preview ?? false,
      force: values.force ?? false,
      process: values.process ?? false,
    });
    if (ok) {
      success++;
    } else {
      failed++;
    }
  }

  console.log(`\nDone: ${success} succeeded, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

main();
