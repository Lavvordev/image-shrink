/**
 * Manual test for extreme edge cases – not run in CI because it's slow and noisy.
 * Run with: npx ts-node test/manual/corrupt-handling.test.ts
 */
import { shrinkImage } from '../../src/index';
import sharp from 'sharp';

async function testCorruptScenarios() {
  console.log('=== Manual corrupt handling test ===\n');

  // Case 1: Empty buffer
  console.log('1. Empty buffer (0 bytes)');
  const empty = Buffer.alloc(0);
  const result1 = await shrinkImage(empty);
  console.log(`   Output format: ${result1.outputFormat}, size: ${result1.shrunkSize} bytes`);
  console.log(`   Expected: original, 0 bytes - ${result1.outputFormat === 'original' && result1.shrunkSize === 0 ? 'PASS' : 'FAIL'}\n`);

  // Case 2: Random binary garbage
  console.log('2. Random binary garbage (256 bytes)');
  const garbage = Buffer.from([0xff, 0xee, 0xdd, 0xcc, 0xbb, 0xaa, 0x99, 0x88]);
  const result2 = await shrinkImage(garbage);
  console.log(`   Output format: ${result2.outputFormat}, saved ${result2.savedPercent}%`);
  console.log(`   Expected: original, 0% saved - ${result2.outputFormat === 'original' && result2.savedPercent === 0 ? 'PASS' : 'FAIL'}\n`);

  // Case 3: Very large image (simulate 10k x 10k)
  console.log('3. Large image 10k x 10k JPEG (generating...)');
  const largeBuffer = await sharp({
    create: { width: 10000, height: 10000, channels: 3, background: '#ff6600' }
  }).jpeg().toBuffer();
  console.log(`   Original size: ${(largeBuffer.length / 1024 / 1024).toFixed(2)} MB`);
  const start = Date.now();
  const result3 = await shrinkImage(largeBuffer, { maxWidth: 2000 });
  const duration = Date.now() - start;
  console.log(`   Shrunk size: ${(result3.shrunkSize / 1024 / 1024).toFixed(2)} MB (${result3.savedPercent}% saved)`);
  console.log(`   Time: ${duration} ms`);
  console.log(`   Expected: shrunk size < original - ${result3.shrunkSize < result3.originalSize ? 'PASS' : 'FAIL'}\n`);

  // Case 4: Base64 string with data URL prefix (common mistake)
  console.log('4. Base64 string WITH data:image/png;base64 prefix');
  const pngBuffer = await sharp({
    create: { width: 100, height: 100, channels: 3, background: '#0000ff' }
  }).png().toBuffer();
  const badBase64 = `data:image/png;base64,${pngBuffer.toString('base64')}`;
  const result4 = await shrinkImage(badBase64);
  console.log(`   This will likely fail because of the prefix - output format: ${result4.outputFormat}`);
  console.log(`   Recommendation: strip "data:image/.*;base64," before passing.\n`);

  // Case 5: failOnError=true with garbage
  console.log('5. failOnError=true with garbage input');
  try {
    await shrinkImage(garbage, { failOnError: true });
    console.log('   FAIL: Should have thrown but did not');
  } catch (err) {
    console.log(`   PASS: Threw correctly: ${(err as Error).message}`);
  }
}

testCorruptScenarios().catch(console.error);