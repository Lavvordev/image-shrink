/**
 * Full CLI integration tests.
 * These spawn actual child processes and do real file I/O.
 * They're slower, which is why they're in a separate file
 * and not run in CI by default.
 * 
 * To run: npm run test:integration
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const execAsync = promisify(exec);

async function createTestImage(): Promise<string> {
  const outputPath = path.join(__dirname, 'fixtures', 'test-input.jpg');
  const dir = path.dirname(outputPath);
  
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  const buffer = await sharp({
    create: {
      width: 1600,
      height: 1200,
      channels: 3,
      background: { r: 128, g: 128, b: 128 }
    }
  }).jpeg().toBuffer();
  
  fs.writeFileSync(outputPath, buffer);
  return outputPath;
}

describe('CLI integration tests', () => {
  let testImagePath: string;
  let outputPath: string;

  beforeAll(async () => {
    testImagePath = await createTestImage();
    outputPath = path.join(__dirname, 'fixtures', 'test-output.webp');
  });

  afterAll(() => {
    // Cleanup test files
    if (fs.existsSync(testImagePath)) fs.unlinkSync(testImagePath);
    if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
  });

  test('CLI processes image with default settings', async () => {
    const { stdout, stderr } = await execAsync(
      `node dist/cli.js ${testImagePath} -o ${outputPath}`
    );
    
    expect(fs.existsSync(outputPath)).toBe(true);
    const stats = fs.statSync(outputPath);
    expect(stats.size).toBeGreaterThan(0);
    expect(stats.size).toBeLessThan(fs.statSync(testImagePath).size);
  });

  test('CLI respects quality flag', async () => {
    const lowQualityPath = path.join(__dirname, 'fixtures', 'low-quality.webp');
    const highQualityPath = path.join(__dirname, 'fixtures', 'high-quality.webp');
    
    await execAsync(`node dist/cli.js ${testImagePath} -o ${lowQualityPath} -q 30`);
    await execAsync(`node dist/cli.js ${testImagePath} -o ${highQualityPath} -q 90`);
    
    const lowSize = fs.statSync(lowQualityPath).size;
    const highSize = fs.statSync(highQualityPath).size;
    
    // Lower quality should be smaller, but not always guarantee with WebP
    // This is a reasonable expectation though
    expect(lowSize).toBeLessThanOrEqual(highSize);
    
    fs.unlinkSync(lowQualityPath);
    fs.unlinkSync(highQualityPath);
  });

  test('CLI respects max-width flag', async () => {
    const resizedPath = path.join(__dirname, 'fixtures', 'resized.webp');
    await execAsync(`node dist/cli.js ${testImagePath} -o ${resizedPath} -w 400`);
    
    const metadata = await sharp(resizedPath).metadata();
    expect(metadata.width).toBeLessThanOrEqual(400);
    
    fs.unlinkSync(resizedPath);
  });

  test('CLI shows help with --help', async () => {
    const { stdout } = await execAsync(`node dist/cli.js --help`);
    expect(stdout).toContain('image-shrink');
    expect(stdout).toContain('--output');
    expect(stdout).toContain('--quality');
  });
});