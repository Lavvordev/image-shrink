// Increase default timeout for image processing. Sharp can be slow on CI.
jest.setTimeout(30000);

// Suppress sharp's libvips warnings during tests. They're noisy and not useful here.
process.env.SHARP_IGNORE_GLOBAL_LIBVIPS = '1';