#!/usr/bin/env node

/**
 * Performance benchmark for @lavvordev/image-shrink
 * Run: npm run benchmark
 */

const { shrinkImage } = require('../dist/index');
const sharp = require('sharp');

async function generateTestImage(width, height, quality = 95) {
  return await sharp({
    create: {
      width,
      height,
      channels: 3,
      background: { r: 128, g: 128, b: 128 }
    }
  })
    .jpeg({ quality })
    .toBuffer();
}

async function benchmark(label, fn) {
  const start = process.hrtime.bigint();
  const result = await fn();
  const end = process.hrtime.bigint();
  const durationMs = Number(end - start) / 1_000_000;
  return { result, durationMs };
}

async function run() {
  console.log('=== @lavvordev/image-shrink Benchmark ===\n');

  const sizes = [
    { label: 'HD (1920x1080)', width: 1920, height: 1080, quality: 90 },
    { label: '4K (3840x2160)', width: 3840, height: 2160, quality: 85 },
    { label: 'Small (800x600)', width: 800, height: 600, quality: 80 }
  ];

  for (const { label, width, height, quality } of sizes) {
    console.log(`Generating ${label} image...`);
    const original = await generateTestImage(width, height, quality);
    const originalSizeKB = original.length / 1024;

    const { result, durationMs } = await benchmark('shrink', () =>
      shrinkImage(original, { format: 'webp', quality: 75 })
    );

    const shrunkSizeKB = result.shrunkSize / 1024;
    const savedPercent = result.savedPercent;

    console.log(`  Original: ${originalSizeKB.toFixed(2)} KB`);
    console.log(`  Shrunk:   ${shrunkSizeKB.toFixed(2)} KB`);
    console.log(`  Saved:    ${savedPercent}%`);
    console.log(`  Time:     ${durationMs.toFixed(2)} ms\n`);
  }
}

run().catch(console.error);