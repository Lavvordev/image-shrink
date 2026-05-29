/**
 * Shared types for @lavvordev/image-shrink
 */
export type OutputFormat = 'webp' | 'jpeg' | 'png' | 'avif';

export interface ImageShrinkOptions {
  /** Output format – default 'webp' */
  format?: OutputFormat;
  /** Quality 1-100 – default 80. Lower = smaller but uglier. */
  quality?: number;
  /** Strip EXIF, IPTC, XMP, GPS – default true. Nobody needs your photo's geolocation. */
  stripMetadata?: boolean;
  /** Max width in pixels – preserves aspect ratio. */
  maxWidth?: number;
  /** Max height in pixels – preserves aspect ratio. */
  maxHeight?: number;
  /** Throw error instead of returning original buffer on failure – default false. */
  failOnError?: boolean;
}

export interface ShrinkResult {
  /** Optimized image buffer – ready to save or stream. */
  buffer: Buffer;
  /** Original size in bytes – before we touched it. */
  originalSize: number;
  /** New size in bytes – hopefully much smaller. */
  shrunkSize: number;
  /** Actual output format used (or 'original' if fallback kicked in). */
  outputFormat: OutputFormat | 'original';
  /** Percentage saved – e.g., 85.2 means 85.2% smaller. */
  savedPercent: number;
}

// New types for v1.1.0 responsive feature
export interface ResponsiveSizesOptions extends ImageShrinkOptions {
  /** Array of widths to generate (e.g., [400, 800, 1200]) */
  widths: number[];
  /** Optional prefix for output identification – not used in output, just metadata */
  _suffix?: string;
}

export interface ResponsiveResult {
  /** Width of this generated image in pixels */
  width: number;
  /** Optimized image buffer for this size */
  buffer: Buffer;
  /** Size in bytes of this output */
  size: number;
}