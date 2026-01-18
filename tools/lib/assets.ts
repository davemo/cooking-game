import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ASSETS_PATH = join(import.meta.dir, "../../assets.json");

export interface Asset {
  id: number;
  category: string;
  name: string;
  description: string;
  dimensions: string;
  frames: number;
  zone?: string;
  recipe?: string[];
  gold_value?: number;
  passes: boolean;
  prompt: string;
}

function loadAssets(): Asset[] {
  const content = readFileSync(ASSETS_PATH, "utf-8");
  return JSON.parse(content);
}

export function getAssetByName(name: string): Asset | undefined {
  return loadAssets().find((a) => a.name === name);
}

export function getAssetById(id: number): Asset | undefined {
  return loadAssets().find((a) => a.id === id);
}

export function getAssetsByCategory(category: string): Asset[] {
  return loadAssets().filter((a) => a.category === category);
}

export function getAllAssets(): Asset[] {
  return loadAssets();
}

export function getCategories(): string[] {
  const assets = loadAssets();
  return [...new Set(assets.map((a) => a.category))];
}

export function markAssetPassed(name: string): void {
  const assets = loadAssets();
  const asset = assets.find((a) => a.name === name);
  if (asset) {
    asset.passes = true;
    writeFileSync(ASSETS_PATH, JSON.stringify(assets, null, 2) + "\n");
  }
}
