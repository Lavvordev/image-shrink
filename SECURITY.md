# Security Policy

## Supported Versions

| Version | Supported          |
|---------|--------------------|
| 1.x.x   | Yes                |
| < 1.0   | No                 |

## Reporting a Vulnerability

If you discover a security vulnerability within `@lavvordev/image-shrink`, please follow these steps:

1. Do not open a public GitHub issue.
2. Send an email to **security@lavvordev.dev** with the subject line: `[image-shrink] vulnerability report`.
3. Include as much detail as possible: reproduction steps, potential impact, and any suggested fixes.

You can expect an initial response within 48 hours. We will keep you informed as we investigate and resolve the issue.

## Security Considerations

- The package uses `sharp` which relies on libvips. Keep `sharp` updated to the latest version to receive security patches.
- Input images are processed in memory – avoid processing extremely large files (> 50 MB) to prevent excessive memory usage.
- The `failOnError` option (default `false`) prevents crashes but may return original buffers. Set to `true` if you must validate image integrity strictly.

## Responsible Disclosure

We follow responsible disclosure practices. Once a fix is released, we will credit the reporter in the CHANGELOG (unless anonymity is requested).