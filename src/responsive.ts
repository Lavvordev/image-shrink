import { shrinkImage } from './index';
import { ResponsiveSizesOptions, ResponsiveResult } from './types';

/**
 * Generate multiple responsive image sizes from a single input.
 * Perfect for HTML srcset attributes.
 * 
 * I've seen this break before when users pass an empty widths array.
 * Also when widths contain non-numbers or negative values.
 * We validate and filter aggressively.
 * 
 * Example:
 *   const sizes = await generateResponsiveSizes(input, { widths: [400, 800, 1200] });
 *   sizes.forEach(size => {
 *     fs.writeFileSync(`photo-${size.width}.webp`, size.buffer);
 *   });
 */
export async function generateResponsiveSizes(
  input: Buffer | Uint8Array | string,
  options: ResponsiveSizesOptions
): Promise<ResponsiveResult[]> {
  const { widths, ...shrinkOptions } = options;

  // Validate widths array – don't crash on empty or invalid input
  if (!Array.isArray(widths) || widths.length === 0) {
    throw new Error('ResponsiveSizesOptions.widths must be a non-empty array of numbers');
  }

  // Filter out non-numbers, negative values, and zeros
  // Sorting isn't required but it's nice to have predictable order
  const validWidths = widths
    .filter(w => typeof w === 'number' && !isNaN(w) && w > 0)
    .sort((a, b) => a - b);

  if (validWidths.length === 0) {
    throw new Error('ResponsiveSizesOptions.widths must contain at least one positive number');
  }

  const results: ResponsiveResult[] = [];

  // Process each width sequentially.
  // Parallel would be faster but could overwhelm memory on large batches.
  // If users need parallel, they can call this function multiple times.
  for (const width of validWidths) {
    const result = await shrinkImage(input, {
      ...shrinkOptions,
      maxWidth: width
    });

    results.push({
      width,
      buffer: result.buffer,
      size: result.shrunkSize
    });
  }

  return results;
}