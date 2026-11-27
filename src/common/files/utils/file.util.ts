import sharp from 'sharp';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { BadRequestException } from '../../error-handling/custom-excepction/bad-request.exceprions.js';

let isCloudinaryConfigured = false;

function getCloudinary() {
  const cloudinaryUrl = process.env.CLOUDINARY_URL?.trim();
  if (cloudinaryUrl) {
    if (!isCloudinaryConfigured) {
      cloudinary.config(cloudinaryUrl);
      isCloudinaryConfigured = true;
    }
    return cloudinary;
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (cloudName && apiKey && apiSecret) {
    if (!isCloudinaryConfigured) {
      cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
        secure: true,
      });
      isCloudinaryConfigured = true;
    }
    return cloudinary;
  }

  return null;
}

/**
 * Resizes, optimizes with Sharp and stores/uploads an uploaded image.
 * If Cloudinary is configured via environment variables, uploads to Cloudinary
 * and returns the secure HTTPS URL (e.g. https://res.cloudinary.com/...).
 * Otherwise falls back to storing under uploads/<folder> and returns relative path.
 */
export async function processAndSaveImage(
  buffer: Buffer,
  destinationFolder: string,
  prefix: string,
  width = 600,
  height = 600,
): Promise<string> {
  let processedBuffer: Buffer;

  try {
    processedBuffer = await sharp(buffer)
      .rotate()
      .resize(width, height, { fit: 'cover' })
      .toFormat('jpeg')
      .jpeg({ quality: 85, mozjpeg: true })
      .toBuffer();
  } catch {
    throw new BadRequestException('Uploaded file is not a valid image');
  }

  const cloud = getCloudinary();
  if (cloud) {
    return new Promise<string>((resolve, reject) => {
      const uploadStream = cloud.uploader.upload_stream(
        {
          folder: `restaurant/${destinationFolder}`,
          public_id: `${prefix}-${crypto.randomUUID()}`,
          resource_type: 'image',
          format: 'jpeg',
        },
        (error, result: UploadApiResponse | undefined) => {
          if (error || !result) {
            return reject(new BadRequestException(`Cloudinary upload failed: ${error?.message || 'unknown error'}`));
          }
          resolve(result.secure_url);
        },
      );
      uploadStream.end(processedBuffer);
    });
  }

  // Fallback to local uploads directory if Cloudinary is not configured
  const filename = `${prefix}-${crypto.randomUUID()}.jpeg`;
  const targetDir = path.join(process.cwd(), 'uploads', destinationFolder);

  await fs.mkdir(targetDir, { recursive: true });
  const targetPath = path.join(targetDir, filename);
  await fs.writeFile(targetPath, processedBuffer);

  return `${destinationFolder}/${filename}`;
}
