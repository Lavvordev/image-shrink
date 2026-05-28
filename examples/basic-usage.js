#!/usr/bin/env node

/**
 * Basic usage example for @lavvordev/image-shrink
 * Run: node examples/basic-usage.js [input.jpg] [output.webp]
 */

const fs = require('fs');
const path = require('path');
const { shrinkImage } = require('../dist/index');

async function main() {
  const inputPath = process.argv[2];
  const outputPath = process.argv[3] || './optimized.webp';

  if (!inputPath) {
    console.error('Usage: node examples/basic-usage.js <input.jpg> [output.webp]');
    console.error('Example: node examples/basic-usage.js my-photo.jpg result.webp');
    process.exit(1);
  }

  if (!fs.existsSync(inputPath)) {
    console.error(`Input file not found: ${inputPath}`);
    process.exit(1);
  }

  console.log(`Reading: ${inputPath}`);
  const inputBuffer = fs.readFileSync(inputPath);
  console.log(`Original size: ${(inputBuffer.length / 1024).toFixed(2)} KB`);

  console.log('Optimizing...');
  const result = await shrinkImage(inputBuffer, {
    format: 'webp',
    quality: 75,
    stripMetadata: true,
    maxWidth: 1200
  });

  console.log(`Output size: ${(result.shrunkSize / 1024).toFixed(2)} KB`);
  console.log(`Saved: ${result.savedPercent}%`);
  console.log(`Format: ${result.outputFormat}`);

  fs.writeFileSync(outputPath, result.buffer);
  console.log(`Saved to: ${outputPath}`);
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});