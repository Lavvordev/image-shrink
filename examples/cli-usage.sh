#!/bin/bash

# CLI Usage Examples for @lavvordev/image-shrink
# This file is for documentation purposes - can be run as a demo

echo "=== @lavvordev/image-shrink CLI Examples ==="
echo ""

# Check if a test image exists
TEST_IMAGE="./test-image.jpg"
if [ ! -f "$TEST_IMAGE" ]; then
    echo "Warning: Test image not found at $TEST_IMAGE"
    echo "Create one with: node examples/create-test-image.js"
    echo ""
    echo "Showing commands only (no execution):"
    echo ""
else
    echo "Using test image: $TEST_IMAGE"
    echo ""
fi

# Example 1: Basic compression
echo "1. Basic compression (default WebP, quality 80):"
echo "   npx @lavvordev/image-shrink $TEST_IMAGE"
echo ""

# Example 2: Custom quality and output
echo "2. Custom quality (75) and output filename:"
echo "   npx @lavvordev/image-shrink $TEST_IMAGE -o compressed.webp -q 75"
echo ""

# Example 3: Resize to max width
echo "3. Resize to max width 800px (preserves aspect ratio):"
echo "   npx @lavvordev/image-shrink $TEST_IMAGE -w 800"
echo ""

# Example 4: Convert to AVIF format
echo "4. Convert to AVIF format with quality 65:"
echo "   npx @lavvordev/image-shrink $TEST_IMAGE --format avif --quality 65"
echo ""

# Example 5: Keep metadata (EXIF, GPS)
echo "5. Keep all metadata (EXIF, GPS, timestamps):"
echo "   npx @lavvordev/image-shrink $TEST_IMAGE --keep-metadata"
echo ""

# Example 6: Fail on error (strict mode)
echo "6. Strict mode - throw error instead of silent fallback:"
echo "   npx @lavvordev/image-shrink $TEST_IMAGE --fail-on-error"
echo ""

# Example 7: Multiple options together
echo "7. Multiple options: WebP, quality 70, max width 1200px, remove metadata:"
echo "   npx @lavvordev/image-shrink $TEST_IMAGE -f webp -q 70 -w 1200 --keep-metadata"
echo ""

# Example 8: Show help
echo "8. Show all available options:"
echo "   npx @lavvordev/image-shrink --help"
echo ""

echo "=== End of Examples ==="