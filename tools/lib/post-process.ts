import { execSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, unlinkSync, rmdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

export interface PostProcessOptions {
  /** Target width in pixels */
  width: number;
  /** Target height in pixels */
  height: number;
  /** Enable checkerboard to alpha conversion */
  removeCheckerboard?: boolean;
}

/**
 * Post-process a generated image:
 * 1. Convert checkerboard background to true alpha transparency
 * 2. Resize to target dimensions using nearest-neighbor (pixel-perfect)
 */
export async function postProcessImage(
  inputBuffer: Buffer,
  options: PostProcessOptions
): Promise<Buffer> {
  const { width, height, removeCheckerboard = true } = options;

  // Create temp directory for processing
  const tempDir = mkdtempSync(join(tmpdir(), "stonekettle-"));
  const inputPath = join(tempDir, "input.png");
  const outputPath = join(tempDir, "output.png");

  try {
    // Write input buffer to temp file
    writeFileSync(inputPath, inputBuffer);

    if (removeCheckerboard) {
      // Get the input image dimensions
      const dims = execSync(`magick identify -format "%w %h" "${inputPath}"`, {
        encoding: "utf-8",
      }).trim();
      const [imgWidth, imgHeight] = dims.split(" ").map(Number);
      const maxX = imgWidth - 1;
      const maxY = imgHeight - 1;

      // The checkerboard pattern uses two grey colors
      // Flood-fill from all four corners to catch the background
      // Using -fuzz to allow slight color variations
      // -alpha set ensures we have an alpha channel to work with
      const commands = [
        `magick "${inputPath}" -alpha set -fuzz 5% -fill none -draw "color 0,0 floodfill" "${outputPath}"`,
        `magick "${outputPath}" -fuzz 5% -fill none -draw "color ${maxX},0 floodfill" "${outputPath}"`,
        `magick "${outputPath}" -fuzz 5% -fill none -draw "color 0,${maxY} floodfill" "${outputPath}"`,
        `magick "${outputPath}" -fuzz 5% -fill none -draw "color ${maxX},${maxY} floodfill" "${outputPath}"`,
      ];

      for (const cmd of commands) {
        execSync(cmd, { stdio: "pipe" });
      }
    } else {
      // Just copy input to output path for resize step
      execSync(`cp "${inputPath}" "${outputPath}"`, { stdio: "pipe" });
    }

    // Resize using nearest-neighbor (Point filter) to preserve pixel art crispness
    execSync(
      `magick "${outputPath}" -filter Point -resize ${width}x${height}! "${outputPath}"`,
      { stdio: "pipe" }
    );

    // Read the processed image
    const outputBuffer = readFileSync(outputPath);
    return outputBuffer;
  } finally {
    // Cleanup temp files
    try {
      unlinkSync(inputPath);
      unlinkSync(outputPath);
      rmdirSync(tempDir);
    } catch {
      // Ignore cleanup errors
    }
  }
}

/**
 * Parse dimension string like "32x32" into width/height
 */
export function parseDimensions(dimensions: string): { width: number; height: number } {
  const match = dimensions.match(/^(\d+)x(\d+)$/);
  if (!match) {
    throw new Error(`Invalid dimensions format: ${dimensions}`);
  }
  return {
    width: parseInt(match[1], 10),
    height: parseInt(match[2], 10),
  };
}
