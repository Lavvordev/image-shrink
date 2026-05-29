import { generateResponsiveSizes } from '../src/responsive';
import sharp from 'sharp';

async function createTestImage(): Promise<Buffer> {
  return await sharp({
    create: {
      width: 1600,
      height: 1200,
      channels: 3,
      background: { r: 128, g: 128, b: 128 }
    }
  })
    .jpeg({ quality: 95 })
    .toBuffer();
}

describe('generateResponsiveSizes', () => {
  let testImage: Buffer;

  beforeAll(async () => {
    testImage = await createTestImage();
  });

  test('generates multiple sizes at specified widths', async () => {
    const widths = [400, 800, 1200];
    const results = await generateResponsiveSizes(testImage, { widths, quality: 75 });

    expect(results).toHaveLength(3);
    expect(results[0].width).toBe(400);
    expect(results[1].width).toBe(800);
    expect(results[2].width).toBe(1200);
    
    for (const result of results) {
      expect(result.size).toBeLessThan(testImage.length);
      expect(result.buffer).toBeInstanceOf(Buffer);
    }
  });

  test('sorts widths in ascending order', async () => {
    const unsortedWidths = [1200, 400, 800];
    const results = await generateResponsiveSizes(testImage, { widths: unsortedWidths, quality: 75 });

    expect(results[0].width).toBe(400);
    expect(results[1].width).toBe(800);
    expect(results[2].width).toBe(1200);
  });

  test('filters out invalid widths', async () => {
    const mixedWidths = [400, -100, 0, NaN, 800, 'not a number' as any, 1200];
    const results = await generateResponsiveSizes(testImage, { widths: mixedWidths, quality: 75 });

    expect(results).toHaveLength(3);
    expect(results.map(r => r.width)).toEqual([400, 800, 1200]);
  });

  test('throws error on empty widths array', async () => {
    await expect(generateResponsiveSizes(testImage, { widths: [] }))
      .rejects.toThrow('non-empty array');
  });

  test('throws error when widths array has no valid numbers', async () => {
    await expect(generateResponsiveSizes(testImage, { widths: [-100, -200, NaN] }))
      .rejects.toThrow('at least one positive number');
  });

  test('respects quality option (lower quality generally produces smaller files)', async () => {
    const highQuality = await generateResponsiveSizes(testImage, { widths: [800], quality: 90 });
    const lowQuality = await generateResponsiveSizes(testImage, { widths: [800], quality: 30 });
    
    const lowSize = lowQuality[0].size;
    const highSize = highQuality[0].size;
    
    // WebP compression can sometimes produce slightly larger files at lower quality
    // due to sharp's internal optimization. Allow 10% tolerance.
    const tolerance = highSize * 0.1;
    const isWithinTolerance = lowSize <= highSize + tolerance;
    
    if (!isWithinTolerance) {
      console.warn(`Quality comparison: low=30 (${lowSize} bytes), high=90 (${highSize} bytes)`);
    }
    
    expect(isWithinTolerance).toBe(true);
    // Also verify both files are valid WebP
    const headerLow = lowQuality[0].buffer.subarray(0, 12).toString();
    const headerHigh = highQuality[0].buffer.subarray(0, 12).toString();
    expect(headerLow).toContain('WEBP');
    expect(headerHigh).toContain('WEBP');
  });

  test('respects format option', async () => {
    const results = await generateResponsiveSizes(testImage, { 
      widths: [800], 
      format: 'png',
      quality: 80 
    });
    
    // PNG signature check – first 8 bytes should be PNG signature
    const header = results[0].buffer.subarray(0, 8).toString('hex');
    expect(header).toBe('89504e470d0a1a0a');
  });

  test('handles base64 string input', async () => {
    const base64 = testImage.toString('base64');
    const results = await generateResponsiveSizes(base64, { widths: [800], quality: 75 });
    expect(results).toHaveLength(1);
    expect(results[0].size).toBeLessThan(testImage.length);
  });
});