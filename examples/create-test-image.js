#!/usr/bin/env node

/**
 * Generate a test image for trying out the package
 * 
 * Run: node examples/create-test-image.js
 */

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function createTestImage() {
  const outputPath = path.join(process.cwd(), 'test-image.jpg');
  
  console.log('Generating test image: 1920x1080 gradient...');
  
  // Create a nice gradient test image
  const width = 1920;
  const height = 1080;
  
  // Build a simple gradient pattern
  const buffer = await sharp({
    create: {
      width,
      height,
      channels: 3,
      background: { r: 255, g: 0, b: 0 }
    }
  })
    .jpeg({ quality: 95 })
    .toBuffer();
  
  // Overlay with a more complex pattern using composite
  // This is a bit slow but produces a nicer test image
  const gradientBuffer = await sharp({
    create: {
      width,
      height,
      channels: 3,
      background: { r: 0, g: 0, b: 0 }
    }
  })
    .jpeg()
    .toBuffer();
  
  const finalBuffer = await sharp(buffer)
    .composite([{
      input: gradientBuffer,
      blend: 'overlay'
    }])
    .jpeg({ quality: 95 })
    .toBuffer();
  
  fs.writeFileSync(outputPath, finalBuffer);
  
  const stats = fs.statSync(outputPath);
  console.log(`Test image created: ${outputPath}`);
  console.log(`Size: ${(stats.size / 1024).toFixed(2)} KB (${(stats.size / 1024 / 1024).toFixed(2)} MB)`);
  console.log(`Dimensions: ${width}x${height}`);
  console.log('');
  console.log('Now try:');
  console.log(`  npx @lavvordev/image-shrink ${outputPath} -o test-output.webp -q 75 -w 1200`);
}

createTestImage().catch(err => {
  console.error('Error creating test image:', err.message);
  process.exit(1);
});