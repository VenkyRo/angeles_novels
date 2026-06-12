import { v2 as cloudinary } from 'cloudinary';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import os from 'os';

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || 'ddhj5slhg';
const API_KEY = process.env.CLOUDINARY_API_KEY || '297925838869486';
const API_SECRET = process.env.CLOUDINARY_API_SECRET || '4VihAMFBc5tF0_SwBPHsF7jNGL8';

const isCloudinaryConfigured = !!(CLOUD_NAME && API_KEY && API_SECRET);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: CLOUD_NAME,
    api_key: API_KEY,
    api_secret: API_SECRET
  });
  console.log('Cloudinary storage engine connected successfully.');
} else {
  console.log('Cloudinary keys absent. Falling back to local/static server-side asset storage.');
}

// Multer Disk Storage config with fallback directories
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // If Cloudinary is configured, we write to a temporary platform-independent directory because
    // Vercel/serverless environments have a read-only filesystem (except for /tmp).
    const uploadPath = isCloudinaryConfigured
      ? path.join(os.tmpdir(), 'novel_threads_uploads')
      : path.join(process.cwd(), 'public', 'uploads');

    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req: any, file: Express.Multer.File, cb: any) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Format rejected. Only images are allowed.'), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

export async function uploadImage(filePath: string): Promise<{ url: string; publicId: string }> {
  if (!isCloudinaryConfigured) {
    // If not configured, we extract the relative path relative to 'public' folder
    // e.g. /public/uploads/cover-123.jpg becomes /uploads/cover-123.jpg
    const relativeUrl = filePath.replace(/\\/g, '/').split('/public').pop();
    return { url: relativeUrl || '/uploads/placeholder-cover.jpg', publicId: 'local_storage' };
  }

  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder: 'novel_threads_covers',
      resource_type: 'image'
    });
    
    // Cleanup local temp file safely
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    
    return {
      url: result.secure_url,
      publicId: result.public_id
    };
  } catch (error) {
    console.error('Cloudinary upload failure:', error);
    // Cleanup local temp file safely on upload failure
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (cleanupErr) {
        console.error('Failed to delete temp file on upload failure:', cleanupErr);
      }
    }
    // Return relative URL as fallback on error so we don't break the user flow
    const relativeUrl = filePath.replace(/\\/g, '/').split('/public').pop();
    return { url: relativeUrl || '/uploads/placeholder-cover.jpg', publicId: 'local_storage' };
  }
}

export async function deleteImage(publicId: string): Promise<void> {
  if (!isCloudinaryConfigured || publicId === 'local_storage') {
    return;
  }
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('Cloudinary delete failure:', error);
  }
}
