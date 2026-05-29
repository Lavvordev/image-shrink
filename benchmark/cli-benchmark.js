#!/usr/bin/env node

/**
 * CLI performance benchmark for @lavvordev/image-shrink
 * Compares CLI speed vs programmatic API
 * 
 * Run: node benchmark/cli-benchmark.js
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { shrinkImage } = require('../dist/index');
const sharp = require('sharp');

async function generateTestImage() {
  const outputPath = path.join(__dirname, 'temp-test-image.jpg');
  
  await sharp({
    create: {
      width: 3840,
      height: 2160,
      channels: 3,
      background: { r: 128, g: 100, b: 200 }
    }
  })
    .jpeg({ quality: 95 })
    .toFile(outputPath);
  
  return outputPath;
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

async function runBenchmark() {
  console.log('=== CLI vs Programmatic API Benchmark ===\n');
  
  console.log('Generating test image (4K, 3840x2160)...');
  const testImagePath = await generateTestImage();
  const originalStats = fs.statSync(testImagePath);
  console.log(`Original size: ${formatBytes(originalStats.size)}\n`);
  
  const outputPath = path.join(__dirname, 'temp-benchmark-output.webp');
  const iterations = 5;
  
  // Benchmark CLI
  console.log(`Benchmarking CLI (${iterations} iterations)...`);
  const cliTimes = [];
  
  for (let i = 0; i < iterations; i++) {
    if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
    
    const start = process.hrtime.bigint();
    execSync(`node dist/cli.js ${testImagePath} -o ${outputPath} -q 75 -w 1920`, {
      stdio: 'pipe'
    });
    const end = process.hrtime.bigint();
    const durationMs = Number(end - start) / 1_000_000;
    cliTimes.push(durationMs);
    
    const outputStats = fs.statSync(outputPath);
    const savedPercent = ((1 - outputStats.size / originalStats.size) * 100).toFixed(1);
    console.log(`  Iteration ${i + 1}: ${durationMs.toFixed(2)} ms, saved ${savedPercent}%`);
  }
  
  const avgCliTime = cliTimes.reduce((a, b) => a + b, 0) / iterations;
  console.log(`\nCLI Average: ${avgCliTime.toFixed(2)} ms\n`);
  
  // Benchmark Programmatic API
  console.log(`Benchmarking Programmatic API (${iterations} iterations)...`);
  const inputBuffer = fs.readFileSync(testImagePath);
  const apiTimes = [];
  
  for (let i = 0; i < iterations; i++) {
    const start = process.hrtime.bigint();
    const result = await shrinkImage(inputBuffer, {
      format: 'webp',
      quality: 75,
      maxWidth: 1920
    });
    const end = process.hrtime.bigint();
    const durationMs = Number(end - start) / 1_000_000;
    apiTimes.push(durationMs);
    
    const savedPercent = result.savedPercent;
    console.log(`  Iteration ${i + 1}: ${durationMs.toFixed(2)} ms, saved ${savedPercent}%`);
    
    if (i === 0) {
      fs.writeFileSync(outputPath.replace('benchmark', 'api-output'), result.buffer);
    }
  }
  
  const avgApiTime = apiTimes.reduce((a, b) => a + b, 0) / iterations;
  console.log(`\nProgrammatic API Average: ${avgApiTime.toFixed(2)} ms`);
  
  // Comparison
  console.log('\n=== Results ===');
  console.log(`CLI overhead: ${(avgCliTime - avgApiTime).toFixed(2)} ms (${((avgCliTime / avgApiTime - 1) * 100).toFixed(1)}% slower)`);
  console.log(`\nCLI is slightly slower because it spawns a new process and reads/writes files.`);
  console.log(`For batch processing, use the programmatic API. For one-off tasks, CLI is fine.`);
  
  // Cleanup
  if (fs.existsSync(testImagePath)) fs.unlinkSync(testImagePath);
  if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
}

runBenchmark().catch(err => {
  console.error('Benchmark error:', err.message);
  process.exit(1);
});