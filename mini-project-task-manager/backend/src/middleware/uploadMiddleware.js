import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export function resolveUploadDir() {
  const dir = process.env.UPLOAD_DIR || path.resolve(process.cwd(), 'uploads');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function createAttachmentUpload() {
  const maxBytes = (Number(process.env.MAX_FILE_SIZE_MB) || 5) * 1024 * 1024;

  const storage = multer.diskStorage({
    destination(_req, _file, cb) {
      cb(null, resolveUploadDir());
    },
    filename(_req, file, cb) {
      const ext = path.extname(file.originalname).toLowerCase() || '.png';
      const base = path
        .basename(file.originalname, ext)
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .slice(0, 40);
      cb(null, `${base || 'task'}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`);
    },
  });

  function fileFilter(_req, file, cb) {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      const error = new Error('Attachment must be a JPEG, PNG, WebP, or GIF image');
      error.statusCode = 400;
      return cb(error, false);
    }
    cb(null, true);
  }

  return multer({
    storage,
    fileFilter,
    limits: { fileSize: maxBytes },
  });
}
