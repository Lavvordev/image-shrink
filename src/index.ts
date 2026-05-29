import { ImageShrinkOptions, ShrinkResult } from './types';
import { performShrink } from './core/shrink';

// Defaults that work for 90% of use cases. Quality 80 is the sweet spot – looks good, small.
const DEFAULT_OPTIONS: Required<ImageShrinkOptions> = {
  format: 'webp',
  quality: 80,
  stripMetadata: true,
  maxWidth: 0,
  maxHeight: 0,
  failOnError: false
};

/**
 * Normalizes input to a Buffer.
 * Accepts Buffer (duh), Uint8Array (what multer sometimes gives), or base64 string.
 * 
 * Make sure you don't forget: base64 strings must NOT include the data:image prefix.
 * That's a trap I've fallen into twice. If you have "data:image/png;base64,xyz", strip it first.
 */
function toBuffer(input: Buffer | Uint8Array | string): Buffer {
  if (typeof input === 'string') {
    // Assume raw base64. If it has a comma, the caller messed up. We'll still try.
    return Buffer.from(input, 'base64');
  }
  if (input instanceof Uint8Array) {
    return Buffer.from(input);
  }
  return input;
}

/**
 * The main export. Give it an image buffer and it gives you back a smaller buffer.
 * 
 * Why not throw by default? Because in real APIs, you don't want a single corrupted
 * user upload to crash your whole server. We fall back to original buffer and log.
 * Set failOnError: true if you're paranoid.
 */
export async function shrinkImage(
  input: Buffer | Uint8Array | string,
  options: ImageShrinkOptions = {}
): Promise<ShrinkResult> {
  const opts: Required<ImageShrinkOptions> = { ...DEFAULT_OPTIONS, ...options };
  const buffer = toBuffer(input);
  const originalSize = buffer.length;

  // Guard against empty buffer – sharp would throw. Just return original early.
  if (originalSize === 0) {
    return {
      buffer,
      originalSize: 0,
      shrunkSize: 0,
      outputFormat: 'original',
      savedPercent: 0
    };
  }

  try {
    return await performShrink(buffer, opts);
  } catch (err) {
    // Graceful fallback or hard failure depending on user preference.
    if (opts.failOnError) {
      throw new Error(`ImageShrink failed: ${(err as Error).message}`);
    }
    // I've seen this happen with corrupted JPEGs that sharp can't read.
    // Instead of crashing, we send the original buffer back.
    return {
      buffer,
      originalSize,
      shrunkSize: originalSize,
      outputFormat: 'original',
      savedPercent: 0
    };
  }
}

// Re-export types so consumers don't have to import from a separate file.
export type { ImageShrinkOptions, ShrinkResult, OutputFormat } from './types';

// New exports for v1.1.0
export { generateResponsiveSizes } from './responsive';
export type { ResponsiveSizesOptions, ResponsiveResult } from './types';