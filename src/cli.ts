#!/usr/bin/env node

/**
 * CLI for @lavvordev/image-shrink
 * 
 * Why a CLI? Because not everyone wants to write Node.js scripts.
 * Some people just want to compress an image from their terminal.
 * 
 * Usage:
 *   npx @lavvordev/image-shrink input.jpg -o output.webp -q 80 -w 1200
 */

import { shrinkImage } from './index';
import fs from 'fs';
import path from 'path';

interface CliOptions {
  input: string;
  output: string;
  quality: number;
  format: string;
  maxWidth: number | null;
  maxHeight: number | null;
  stripMetadata: boolean;
  failOnError: boolean;
  showHelp: boolean;
}

function showHelp(): void {
  // I've seen people get lost in CLI tools with no help. This is essential.
  console.log(`
image-shrink - Optimize images from the command line

Usage:
  npx @lavvordev/image-shrink <input> [options]

Options:
  -o, --output <file>     Output file path (default: optimized.webp)
  -q, --quality <num>     Quality 1-100 (default: 80)
  -f, --format <format>   Output format: webp, jpeg, png, avif (default: webp)
  -w, --max-width <px>    Maximum width (preserves aspect ratio)
  -h, --max-height <px>   Maximum height (preserves aspect ratio)
  --keep-metadata         Don't strip EXIF/IPTC/XMP data
  --fail-on-error         Throw error instead of silent fallback
  --help                  Show this help

Examples:
  npx @lavvordev/image-shrink photo.jpg
  npx @lavvordev/image-shrink photo.jpg -o compressed.webp -q 75 -w 1200
  npx @lavvordev/image-shrink large.png --format avif --quality 65
`);
}

function parseArgs(): CliOptions {
  const args = process.argv.slice(2);
  
  // Defaults that won't surprise anyone
  const options: CliOptions = {
    input: '',
    output: 'optimized.webp',
    quality: 80,
    format: 'webp',
    maxWidth: null,
    maxHeight: null,
    stripMetadata: true,
    failOnError: false,
    showHelp: false
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    if (arg === '--help' || arg === '-h') {
      options.showHelp = true;
      return options;
    } else if (arg === '-o' || arg === '--output') {
      options.output = args[++i];
      if (!options.output) {
        throw new Error('Missing value for --output');
      }
    } else if (arg === '-q' || arg === '--quality') {
      const val = parseInt(args[++i], 10);
      if (isNaN(val) || val < 1 || val > 100) {
        throw new Error('Quality must be a number between 1 and 100');
      }
      options.quality = val;
    } else if (arg === '-f' || arg === '--format') {
      options.format = args[++i];
      const validFormats = ['webp', 'jpeg', 'png', 'avif'];
      if (!validFormats.includes(options.format)) {
        throw new Error(`Format must be one of: ${validFormats.join(', ')}`);
      }
    } else if (arg === '-w' || arg === '--max-width') {
      const val = parseInt(args[++i], 10);
      if (isNaN(val) || val <= 0) {
        throw new Error('Max width must be a positive number');
      }
      options.maxWidth = val;
    } else if (arg === '-h' || arg === '--max-height') {
      const val = parseInt(args[++i], 10);
      if (isNaN(val) || val <= 0) {
        throw new Error('Max height must be a positive number');
      }
      options.maxHeight = val;
    } else if (arg === '--keep-metadata') {
      options.stripMetadata = false;
    } else if (arg === '--fail-on-error') {
      options.failOnError = true;
    } else if (!arg.startsWith('-')) {
      options.input = arg;
    }
  }

  return options;
}

async function run(): Promise<void> {
  let options: CliOptions;
  
  try {
    options = parseArgs();
  } catch (err) {
    console.error(`Error: ${(err as Error).message}`);
    showHelp();
    process.exit(1);
  }

  if (options.showHelp) {
    showHelp();
    process.exit(0);
  }

  if (!options.input) {
    console.error('Error: No input file specified.');
    showHelp();
    process.exit(1);
  }

  if (!fs.existsSync(options.input)) {
    console.error(`Error: Input file not found: ${options.input}`);
    process.exit(1);
  }

  // Read the input file
  const inputBuffer = fs.readFileSync(options.input);
  const originalSizeKB = inputBuffer.length / 1024;
  console.log(`Input: ${options.input} (${originalSizeKB.toFixed(2)} KB)`);

  try {
    const result = await shrinkImage(inputBuffer, {
      format: options.format as any,
      quality: options.quality,
      maxWidth: options.maxWidth || undefined,
      maxHeight: options.maxHeight || undefined,
      stripMetadata: options.stripMetadata,
      failOnError: options.failOnError
    });

    const outputSizeKB = result.shrunkSize / 1024;
    console.log(`Output: ${options.output} (${outputSizeKB.toFixed(2)} KB)`);
    console.log(`Saved: ${result.savedPercent}%`);

    fs.writeFileSync(options.output, result.buffer);
    console.log('Done.');
  } catch (err) {
    console.error(`Error: ${(err as Error).message}`);
    process.exit(1);
  }
}

run().catch(err => {
  console.error(`Unexpected error: ${err.message}`);
  process.exit(1);
});