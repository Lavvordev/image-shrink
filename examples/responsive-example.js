#!/usr/bin/env node

/**
 * Example: Generate multiple responsive image sizes for HTML srcset
 * 
 * Run: node examples/responsive-example.js <input-image>
 * 
 * This creates files: output-400.webp, output-800.webp, output-1200.webp
 */

const fs = require('fs');
const path = require('path');
const { generateResponsiveSizes } = require('../dist/index');

async function main() {
  const inputPath = process.argv[2];
  
  if (!inputPath) {
    console.error('Usage: node examples/responsive-example.js <input-image>');
    console.error('Example: node examples/responsive-example.js my-photo.jpg');
    process.exit(1);
  }
  
  if (!fs.existsSync(inputPath)) {
    console.error(`File not found: ${inputPath}`);
    process.exit(1);
  }
  
  console.log(`Reading: ${inputPath}`);
  const inputBuffer = fs.readFileSync(inputPath);
  const originalSizeKB = inputBuffer.length / 1024;
  console.log(`Original size: ${originalSizeKB.toFixed(2)} KB`);
  
  // Common responsive breakpoints for web
  const widths = [400, 800, 1200, 1600];
  
  console.log(`Generating ${widths.length} responsive sizes...`);
  
  const sizes = await generateResponsiveSizes(inputBuffer, {
    widths: widths,
    format: 'webp',
    quality: 75,
    stripMetadata: true
  });
  
  console.log('\nGenerated files:');
  let totalSavedKB = 0;
  
  for (const size of sizes) {
    const filename = `output-${size.width}.webp`;
    fs.writeFileSync(filename, size.buffer);
    const sizeKB = size.size / 1024;
    const savedPercent = ((1 - size.size / inputBuffer.length) * 100).toFixed(1);
    totalSavedKB += sizeKB;
    console.log(`  ${filename}: ${sizeKB.toFixed(2)} KB (${savedPercent}% smaller than original)`);
  }
  
  console.log(`\nTotal output size: ${totalSavedKB.toFixed(2)} KB`);
  console.log(`Average saving: ${((1 - totalSavedKB / (originalSizeKB * sizes.length)) * 100).toFixed(1)}%`);
  
  // Generate HTML srcset example
  console.log('\nHTML srcset attribute for responsive images:');
  const srcset = sizes.map(s => `output-${s.width}.webp ${s.width}w`).join(', ');
  console.log(`  srcset="${srcset}"`);
  console.log('  sizes="(max-width: 400px) 400px, (max-width: 800px) 800px, 1200px"');
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});