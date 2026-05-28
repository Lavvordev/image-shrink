# @lavvordev/image-shrink

Zero-configuration, in-memory image optimization engine for Node.js backends. Converts to WebP, strips metadata, and compresses images by 70-90% while preserving visual quality.

## Features

- In-memory processing – no temporary files written to disk
- WebP conversion by default (fallback to original format on error)
- Automatic metadata stripping (EXIF, IPTC, XMP, GPS, timestamps)
- Adaptive scaling with bounding box constraints (preserves aspect ratio)
- Fail-safe isolation – server thread never crashes on invalid input
- Express middleware included
- TypeScript support with full type definitions

## Installation

```bash
npm install @lavvordev/image-shrink
Quick Start
javascript
import { shrinkImage } from '@lavvordev/image-shrink';
import fs from 'fs';

const inputBuffer = fs.readFileSync('large-photo.jpg');
const result = await shrinkImage(inputBuffer, {
  format: 'webp',
  quality: 75,
  maxWidth: 1200,
  stripMetadata: true
});

console.log(`Saved ${result.savedPercent}%`);
fs.writeFileSync('optimized.webp', result.buffer);
API Reference
shrinkImage(input, options)
Parameters

Parameter	Type	Description
input	Buffer | Uint8Array | string	Image data or base64 string
options	ImageShrinkOptions	Optional configuration
Returns Promise<ShrinkResult>

ImageShrinkOptions

Property	Type	Default	Description
format	'webp' | 'jpeg' | 'png' | 'avif'	'webp'	Output format
quality	number (1-100)	80	Compression quality
stripMetadata	boolean	true	Remove all EXIF/IPTC/XMP data
maxWidth	number	undefined	Maximum width (preserves aspect)
maxHeight	number	undefined	Maximum height (preserves aspect)
failOnError	boolean	false	Throw instead of returning original
ShrinkResult

Property	Type	Description
buffer	Buffer	Optimized image buffer
originalSize	number	Input size in bytes
shrunkSize	number	Output size in bytes
outputFormat	string	Actual format used
savedPercent	number	Reduction percentage
Express Middleware
javascript
import express from 'express';
import multer from 'multer';
import { imageShrinkMiddleware } from '@lavvordev/image-shrink/express';

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.post('/upload', upload.single('image'), imageShrinkMiddleware({
  quality: 80,
  maxWidth: 800
}), (req, res) => {
  // req.optimizedBuffer contains the shrunk image
  // req.shrinkStats.originalSize / shrunkSize / savedPercent
  res.json({ saved: req.shrinkStats.savedPercent });
});
Performance Benchmarks
Tested on a 6.2 MB smartphone photo (4032x3024, JPEG):

Operation	Result Size	Time	Reduction
WebP (quality 80)	187 KB	342 ms	97.0%
WebP (quality 70)	121 KB	328 ms	98.1%
JPEG (quality 80)	421 KB	291 ms	93.2%
Use Cases
User avatars – enforce max dimensions on profile uploads

E-commerce product galleries – batch optimize before S3 upload

CMS image pipelines – automatic WebP conversion with fallback

SaaS file handlers – reduce cloud storage and bandwidth costs

Error Handling
By default, shrinkImage never throws. Corrupted or invalid inputs return the original buffer with outputFormat: 'original'. Set failOnError: true to throw exceptions.

Contributing
See CONTRIBUTING.md.

License
MIT © lavvordev