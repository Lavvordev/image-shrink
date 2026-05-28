import express from 'express';
import multer from 'multer';
import request from 'supertest';
import { imageShrinkMiddleware } from '../../src/middleware/express';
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

describe('Express middleware integration', () => {
  let app: express.Application;
  let testImage: Buffer;

  beforeAll(async () => {
    testImage = await createTestImage();
  });

  beforeEach(() => {
    app = express();
  });

  test('attaches optimizedBuffer and shrinkStats to request', async () => {
    const upload = multer({ storage: multer.memoryStorage() });
    app.post(
      '/upload',
      upload.single('image'),
      imageShrinkMiddleware({ quality: 70, maxWidth: 800 }),
      (req, res) => {
        res.json({
          hasBuffer: !!req.optimizedBuffer,
          stats: req.shrinkStats
        });
      }
    );

    const response = await request(app)
      .post('/upload')
      .attach('image', testImage, 'test.jpg');

    expect(response.body.hasBuffer).toBe(true);
    expect(response.body.stats.originalSize).toBe(testImage.length);
    expect(response.body.stats.shrunkSize).toBeLessThan(testImage.length);
    expect(response.body.stats.savedPercent).toBeGreaterThan(0);
  });

  test('passes through when no file is uploaded', async () => {
    const upload = multer();
    app.post(
      '/upload',
      upload.none(),
      imageShrinkMiddleware(),
      (req, res) => {
        res.json({ noFile: true });
      }
    );

    const response = await request(app).post('/upload');
    expect(response.body.noFile).toBe(true);
  });

  test('handles errors when failOnError is true', async () => {
    const upload = multer({ storage: multer.memoryStorage() });
    app.post(
      '/upload',
      upload.single('image'),
      (req: express.Request, _res: express.Response, next: express.NextFunction) => {
        // Corrupt the buffer intentionally
        if ((req as any).file) (req as any).file.buffer = Buffer.from('corrupted');
        next();
      },
      imageShrinkMiddleware({ failOnError: true }),
      (err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
        res.status(500).json({ error: err.message });
      }
    );

    const response = await request(app)
      .post('/upload')
      .attach('image', testImage, 'test.jpg');

    expect(response.status).toBe(500);
    expect(response.body.error).toContain('ImageShrink failed');
  });

  test('applies maxWidth constraint correctly', async () => {
    const upload = multer({ storage: multer.memoryStorage() });
    app.post(
      '/upload',
      upload.single('image'),
      imageShrinkMiddleware({ maxWidth: 400 }),
      async (req, res) => {
        const metadata = await sharp(req.optimizedBuffer as Buffer).metadata();
        res.json({ width: metadata.width });
      }
    );

    const response = await request(app)
      .post('/upload')
      .attach('image', testImage, 'test.jpg');

    expect(response.body.width).toBeLessThanOrEqual(400);
  });
});