import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { resolveUploadDir } from '../middleware/uploadMiddleware.js';

function getMetadataPath() {
  return path.join(resolveUploadDir(), 'metadata.json');
}

async function readMetadata() {
  const metaPath = getMetadataPath();
  try {
    const raw = await fs.readFile(metaPath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

async function writeMetadata(items) {
  const metaPath = getMetadataPath();
  await fs.writeFile(metaPath, JSON.stringify(items, null, 2), 'utf8');
}

export async function listImages(_req, res, next) {
  try {
    const uploadDir = resolveUploadDir();
    const items = await readMetadata();
    const existing = [];

    for (const item of items) {
      try {
        await fs.access(path.join(uploadDir, item.filename));
        existing.push(item);
      } catch {
        // Ignore stale entries whose file was removed on disk
      }
    }

    if (existing.length !== items.length) {
      await writeMetadata(existing);
    }

    res.status(200).json({ count: existing.length, images: existing });
  } catch (error) {
    next(error);
  }
}

export async function uploadImage(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please attach an image file under the "image" field' });
    }

    const title = (req.body.title || req.file.originalname).trim().slice(0, 120);
    const record = {
      id: crypto.randomUUID(),
      title: title || req.file.originalname,
      originalName: req.file.originalname,
      filename: req.file.filename,
      mimeType: req.file.mimetype,
      size: req.file.size,
      url: `/uploads/${req.file.filename}`,
      uploadedAt: new Date().toISOString(),
    };

    const items = await readMetadata();
    items.unshift(record);
    await writeMetadata(items);

    res.status(201).json({
      message: 'Image uploaded successfully',
      image: record,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteImage(req, res, next) {
  try {
    const items = await readMetadata();
    const target = items.find((item) => item.id === req.params.id);

    if (!target) {
      return res.status(404).json({ message: 'Image not found' });
    }

    const filePath = path.join(resolveUploadDir(), target.filename);
    try {
      await fs.unlink(filePath);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }

    const remaining = items.filter((item) => item.id !== req.params.id);
    await writeMetadata(remaining);

    res.status(200).json({ message: 'Image deleted successfully', image: target });
  } catch (error) {
    next(error);
  }
}
