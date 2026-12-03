import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { v2 as cloudinary } from 'cloudinary';

const ALLOWED_IMAGE_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);

const ALLOWED_MODEL_EXTENSIONS = new Set(['.glb', '.gltf']);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_MODEL_BYTES = 50 * 1024 * 1024; // 50 MB

function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

function sanitizeFolder(folder: string): string {
  const cleaned = folder.toLowerCase().replace(/[^a-z0-9_-]/g, '');
  return cleaned || 'properties';
}

function verifyImageMagicBytes(buf: Buffer, mime: string): boolean {
  if (buf.length < 12) return false;
  if (mime === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === 'image/png') {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (mime === 'image/webp') {
    return (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (mime === 'image/avif') {
    return buf.subarray(4, 8).toString('ascii') === 'ftyp';
  }
  return false;
}

function verifyModelMagicBytes(buf: Buffer, ext: string): boolean {
  if (ext === '.glb') {
    return buf.length >= 12 && buf.subarray(0, 4).toString('ascii') === 'glTF';
  }
  if (ext === '.gltf') {
    try {
      const parsed = JSON.parse(buf.toString('utf8')) as { asset?: unknown };
      return Boolean(parsed && typeof parsed === 'object' && 'asset' in parsed);
    } catch {
      return false;
    }
  }
  return false;
}

export async function storeMediaFile(params: {
  file: File;
  folder?: string;
}): Promise<{
  filename: string;
  url: string;
  publicId: string;
  storageProvider: 'cloudinary' | 'local';
  mediaType: 'image' | 'model3d';
  folder: string;
  mimeType: string;
  sizeBytes: number;
}> {
  const { file } = params;
  const folder = sanitizeFolder(params.folder || 'properties');
  const ext = path.extname(file.name).toLowerCase();
  const isModel = ALLOWED_MODEL_EXTENSIONS.has(ext);
  const isImage = ALLOWED_IMAGE_MIME.has(file.type);

  if (!isImage && !isModel) {
    throw new Error(
      'Unsupported file format. Upload JPEG, PNG, WebP, AVIF images or GLB/GLTF 3D models.'
    );
  }

  const maxSize = isModel ? MAX_MODEL_BYTES : MAX_IMAGE_BYTES;
  if (file.size <= 0 || file.size > maxSize) {
    throw new Error(
      `File exceeds maximum allowed size (${isModel ? '50 MB' : '10 MB'}).`
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  if (isImage && !verifyImageMagicBytes(buffer, file.type)) {
    throw new Error('Invalid image header — file contents do not match MIME type.');
  }
  if (isModel && !verifyModelMagicBytes(buffer, ext)) {
    throw new Error('Invalid 3D model file — expected valid GLB binary or GLTF JSON.');
  }

  const safeBase = path
    .basename(file.name, ext)
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .slice(0, 48) || 'asset';
  const uniqueSuffix = crypto.randomBytes(4).toString('hex');
  const finalExt = ext || (file.type === 'image/png' ? '.png' : '.jpg');
  const filename = `${safeBase}-${uniqueSuffix}${finalExt}`;

  // Upload images to Cloudinary if configured
  if (isImage && isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });

    const uploadResult = await new Promise<{ secure_url: string; public_id: string }>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: `elite-estates/${folder}`,
            resource_type: 'image',
            public_id: `${safeBase}-${uniqueSuffix}`,
          },
          (error, result) => {
            if (error || !result) {
              reject(error || new Error('Cloudinary upload failed'));
              return;
            }
            resolve({
              secure_url: result.secure_url,
              public_id: result.public_id,
            });
          }
        );
        stream.end(buffer);
      }
    );

    return {
      filename,
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id,
      storageProvider: 'cloudinary',
      mediaType: 'image',
      folder,
      mimeType: file.type,
      sizeBytes: file.size,
    };
  }

  // Store locally under public/uploads/<folder>/ (or public/models for 3D)
  const relDir = isModel
    ? path.join('uploads', 'models', folder)
    : path.join('uploads', folder);
  const absDir = path.join(process.cwd(), 'public', relDir);
  await fs.mkdir(absDir, { recursive: true });
  const absPath = path.join(absDir, filename);
  await fs.writeFile(absPath, buffer);

  const publicUrl = `/${relDir.replace(/\\/g, '/')}/${filename}`;
  return {
    filename,
    url: publicUrl,
    publicId: '',
    storageProvider: 'local',
    mediaType: isModel ? 'model3d' : 'image',
    folder,
    mimeType: file.type || (isModel ? 'model/gltf-binary' : 'application/octet-stream'),
    sizeBytes: file.size,
  };
}

export async function removeMediaFile(params: {
  url: string;
  publicId?: string;
  storageProvider: 'cloudinary' | 'local';
}): Promise<void> {
  if (params.storageProvider === 'cloudinary' && params.publicId && isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    await cloudinary.uploader.destroy(params.publicId);
    return;
  }

  // Only allow deleting files inside public/uploads/ (never touch core public/images!)
  if (params.url.startsWith('/uploads/')) {
    const normalized = path.normalize(params.url).replace(/^(\.\.[/\\])+/, '');
    const absPath = path.join(process.cwd(), 'public', normalized);
    const uploadsRoot = path.join(process.cwd(), 'public', 'uploads');
    if (absPath.startsWith(uploadsRoot)) {
      await fs.unlink(absPath).catch(() => undefined);
    }
  }
}
