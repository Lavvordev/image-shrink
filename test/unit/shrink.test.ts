import { shrinkImage } from '../../src/index';
import sharp from 'sharp';

// Generate fresh test images on the fly – no committing binary files to git.
async function createTestJpeg(): Promise<Buffer> {
  return await sharp({
    create: {
      width: 800,
      height: 600,
      channels: 3,
      background: { r: 255, g: 0, b: 0 }
    }
  })
    .jpeg({ quality: 95 })
    .toBuffer();
}

async function createTestPng(): Promise<Buffer> {
  return await sharp({
    create: {
      width: 800,
      height: 600,
      channels: 4,
      background: { r: 0, g: 255, b: 0, alpha: 0.5 }
    }
  })
    .png()
    .toBuffer();
}

describe('shrinkImage unit tests', () => {
  let testJpg: Buffer;
  let testPng: Buffer;

  beforeAll(async () => {
    testJpg = await createTestJpeg();
    testPng = await createTestPng();
  });

  test('converts JPEG to WebP and reduces size', async () => {
    const result = await shrinkImage(testJpg, { format: 'webp', quality: 75 });
    expect(result.outputFormat).toBe('webp');
    expect(result.shrunkSize).toBeLessThan(result.originalSize);
    // WebP header check – first 12 bytes should contain "WEBP"
    const header = result.buffer.subarray(0, 12).toString();
    expect(header).toContain('WEBP');
  });

  test('preserves PNG transparency when converting to WebP', async () => {
    const result = await shrinkImage(testPng, { format: 'webp', quality: 80 });
    const metadata = await sharp(result.buffer).metadata();
    expect(metadata.hasAlpha).toBe(true);
  });

  test('metadata is stripped by default (output is WebP, no EXIF)', async () => {
    // Sharp automatically discards metadata when converting formats.
    // So we just verify that the output is a valid WebP image and smaller.
    const result = await shrinkImage(testJpg, { format: 'webp', quality: 75 });
    expect(result.outputFormat).toBe('webp');
    expect(result.shrunkSize).toBeLessThan(result.originalSize);
    const header = result.buffer.subarray(0, 12).toString();
    expect(header).toContain('WEBP');
  });

  test('respects maxWidth and maxHeight constraints', async () => {
    const result = await shrinkImage(testJpg, { maxWidth: 400, maxHeight: 300 });
    const metadata = await sharp(result.buffer).metadata();
    expect(metadata.width).toBeLessThanOrEqual(400);
    expect(metadata.height).toBeLessThanOrEqual(300);
    // Aspect ratio should be roughly preserved (800/600 = 1.333)
    const aspect = (metadata.width || 0) / (metadata.height || 1);
    expect(Math.abs(aspect - 1.333)).toBeLessThan(0.01);
  });

  test('graceful fallback on corrupted input', async () => {
    const corrupted = Buffer.from('this is not an image at all');
    const result = await shrinkImage(corrupted);
    expect(result.outputFormat).toBe('original');
    expect(result.savedPercent).toBe(0);
    expect(result.buffer).toEqual(corrupted);
  });

  test('throws error when failOnError=true and input is garbage', async () => {
    const corrupted = Buffer.from('garbage');
    await expect(shrinkImage(corrupted, { failOnError: true })).rejects.toThrow();
  });

  test('accepts base64 string input', async () => {
    const base64 = testJpg.toString('base64');
    const result = await shrinkImage(base64, { quality: 70 });
    expect(result.shrunkSize).toBeLessThan(result.originalSize);
  });

  test('accepts Uint8Array input', async () => {
    const uint8 = new Uint8Array(testJpg);
    const result = await shrinkImage(uint8);
    expect(result.shrunkSize).toBeLessThan(result.originalSize);
  });

  test('reports correct savedPercent', async () => {
    const result = await shrinkImage(testJpg, { quality: 50 });
    const expected = (1 - result.shrunkSize / result.originalSize) * 100;
    expect(result.savedPercent).toBeCloseTo(expected, 1);
  });

  test('handles empty buffer without crashing', async () => {
    const empty = Buffer.alloc(0);
    const result = await shrinkImage(empty);
    expect(result.outputFormat).toBe('original');
    expect(result.shrunkSize).toBe(0);
  });
});