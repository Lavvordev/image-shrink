# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-05-28

### Added
- Initial release
- `shrinkImage()` core function with Buffer, Uint8Array, and base64 support
- WebP conversion with configurable quality (1-100)
- Metadata stripping (EXIF, IPTC, XMP, GPS)
- Bounding box auto-scaling with aspect ratio preservation
- Express middleware (`/express` subpath export)
- Graceful fallback on corrupted images
- TypeScript declarations
- Unit and integration tests (Jest)
- CI pipeline for Node 18, 20, 22