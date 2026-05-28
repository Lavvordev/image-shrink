import sharp, { Sharp } from 'sharp';
import { ImageShrinkOptions, ShrinkResult } from '../types';

/**
 * Core shrinking logic using sharp.
 * All operations happen in memory – no temp files.
 * 
 * Note: Sharp automatically strips metadata when converting between formats.
 * So we don't need to do anything extra for stripMetadata.
 */
export async function performShrink(
  inputBuffer: Buffer,
  options: Required<ImageShrinkOptions>
): Promise<ShrinkResult> {
  let pipeline: Sharp = sharp(inputBuffer);

  // Resize if user gave max dimensions. 'fit: inside' preserves aspect ratio.
  if (options.maxWidth || options.maxHeight) {
    pipeline = pipeline.resize({
      width: options.maxWidth || undefined,
      height: options.maxHeight || undefined,
      fit: 'inside',
      withoutEnlargement: true
    });
  }

  // Convert to target format with given quality.
  pipeline = pipeline[options.format]({ quality: options.quality });

  const outputBuffer = await pipeline.toBuffer();
  const shrunkSize = outputBuffer.length;
  const originalSize = inputBuffer.length;
  const savedPercent = originalSize === 0 ? 0 :
    parseFloat(((1 - shrunkSize / originalSize) * 100).toFixed(2));

  return {
    buffer: outputBuffer,
    originalSize,
    shrunkSize,
    outputFormat: options.format,
    savedPercent
  };
}