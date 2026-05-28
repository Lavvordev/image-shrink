import { Request, Response, NextFunction } from 'express';
import { shrinkImage, ImageShrinkOptions } from '../index';

// Multer file type
interface MulterFile {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
}

// Intersection type – do not extend Request directly
type MulterRequest = Request & {
  file?: MulterFile;
};

// Extend Express Request for our custom properties
declare global {
  namespace Express {
    interface Request {
      optimizedBuffer?: Buffer;
      shrinkStats?: {
        originalSize: number;
        shrunkSize: number;
        savedPercent: number;
      };
    }
  }
}

export function imageShrinkMiddleware(options?: ImageShrinkOptions) {
  return async (req: MulterRequest, _res: Response, next: NextFunction): Promise<void> => {
    if (!req.file || !req.file.buffer) {
      return next();
    }

    try {
      const result = await shrinkImage(req.file.buffer, options);
      req.optimizedBuffer = result.buffer;
      req.shrinkStats = {
        originalSize: result.originalSize,
        shrunkSize: result.shrunkSize,
        savedPercent: result.savedPercent
      };
      next();
    } catch (err) {
      next(err);
    }
  };
}