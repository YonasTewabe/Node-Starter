const fs = require('fs').promises;
const fsSync = require('fs');
const path = require('path');
const sharp = require('sharp');

const getFiles = async () => {
  try {
    const uploadsDir = path.join(process.cwd(), 'uploads');
    const files = await fs.readdir(uploadsDir);
    return files.map((file) => `uploads/${file}`);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
};

const getFileInfo = async (filename) => {
  try {
    const filePath = path.join(process.cwd(), 'uploads', filename);
    const stats = await fs.stat(filePath);
    return {
      filename,
      path: `uploads/${filename}`,
      size: stats.size,
      createdAt: stats.birthtime,
      modifiedAt: stats.mtime,
    };
  } catch (error) {
    if (error.code === 'ENOENT') {
      return null;
    }
    throw error;
  }
};

const deleteFile = async (filename) => {
  try {
    const filePath = path.join(process.cwd(), 'uploads', filename);
    await fs.unlink(filePath);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') {
      return false;
    }
    throw error;
  }
};

const getFilePath = (filename) => {
  return path.join(process.cwd(), 'uploads', filename);
};

const fileExists = (filename) => {
  const filePath = getFilePath(filename);
  return fsSync.existsSync(filePath);
};

const isImage = (mimetype) => {
  return mimetype && mimetype.startsWith('image/');
};

const compressImage = async (filePath, options = {}) => {
  const {
    maxWidth = 1920,
    maxHeight = 1080,
    format = null, // null means keep original format
  } = options;

  try {
    // Get original stats to compare
    const originalStats = await fs.stat(filePath);
    const originalSize = originalStats.size;

    const image = sharp(filePath);
    const metadata = await image.metadata();

    // Determine output format (keep original if not specified)
    let outputFormat = format || metadata.format;

    // Resize if image is larger than max dimensions
    let pipeline = image;
    if (metadata.width > maxWidth || metadata.height > maxHeight) {
      pipeline = pipeline.resize(maxWidth, maxHeight, {
        fit: 'inside',
        withoutEnlargement: true,
      });
    }

    // Apply lossless compression based on format
    if (outputFormat === 'jpeg' || outputFormat === 'jpg') {
      // JPEG doesn't support true lossless, but quality 100 is the best we can do
      // Note: JPEG is inherently lossy, consider converting to PNG for true lossless
      pipeline = pipeline.jpeg({
        quality: 100,
        progressive: true,
        mozjpeg: true,
      });
    } else if (outputFormat === 'png') {
      // PNG lossless compression (compressionLevel 9 is maximum, no quality needed)
      pipeline = pipeline.png({ compressionLevel: 9, palette: false });
    } else if (outputFormat === 'webp') {
      // WebP lossless mode
      pipeline = pipeline.webp({ lossless: true, effort: 6 });
    } else if (outputFormat === 'avif') {
      // AVIF lossless mode
      pipeline = pipeline.avif({ lossless: true, effort: 4 });
    } else if (outputFormat === 'tiff') {
      // TIFF lossless compression
      pipeline = pipeline.tiff({ compression: 'lzw' });
    }

    // Create temporary file path
    const tempFilePath = `${filePath}.tmp`;

    // Write compressed image to temporary file
    await pipeline.toFile(tempFilePath);

    // Get compressed file stats
    const compressedStats = await fs.stat(tempFilePath);
    const compressedSize = compressedStats.size;

    // Replace original file with compressed version
    await fs.rename(tempFilePath, filePath);

    const compressionRatio = (
      (1 - compressedSize / originalSize) *
      100
    ).toFixed(2);

    return {
      originalSize,
      compressedSize,
      compressionRatio: parseFloat(compressionRatio),
      savedBytes: originalSize - compressedSize,
    };
  } catch (error) {
    // Clean up temporary file if it exists
    const tempFilePath = `${filePath}.tmp`;
    try {
      if (fsSync.existsSync(tempFilePath)) {
        await fs.unlink(tempFilePath);
      }
    } catch (cleanupError) {
      // Ignore cleanup errors
    }
    throw new Error(`Image compression failed: ${error.message}`);
  }
};

module.exports = {
  getFiles,
  getFileInfo,
  deleteFile,
  getFilePath,
  fileExists,
  isImage,
  compressImage,
};
