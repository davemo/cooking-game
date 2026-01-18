import { readFileSync } from "node:fs";
import { join } from "node:path";

const PROMPTS_PATH = join(import.meta.dir, "../../prompts.md");

export function getSystemPrompt(): string {
  const content = readFileSync(PROMPTS_PATH, "utf-8");

  // Find the "Nano-Banana System Prompt" section and extract the code block
  const marker = "## Nano-Banana System Prompt";
  const markerIndex = content.indexOf(marker);
  if (markerIndex === -1) {
    throw new Error("Could not find 'Nano-Banana System Prompt' section in prompts.md");
  }

  const afterMarker = content.slice(markerIndex + marker.length);

  // Find the code block
  const codeBlockStart = afterMarker.indexOf("```");
  if (codeBlockStart === -1) {
    throw new Error("Could not find code block in Nano-Banana System Prompt section");
  }

  // Skip the opening ``` and any language identifier
  const afterOpening = afterMarker.slice(codeBlockStart + 3);
  const newlineIndex = afterOpening.indexOf("\n");
  const contentStart = afterOpening.slice(newlineIndex + 1);

  // Find the closing ```
  const codeBlockEnd = contentStart.indexOf("```");
  if (codeBlockEnd === -1) {
    throw new Error("Could not find closing code block");
  }

  return contentStart.slice(0, codeBlockEnd).trim();
}
