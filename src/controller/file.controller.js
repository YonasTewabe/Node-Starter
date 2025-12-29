const catchAsync = require('../utils/catchAsync');
const { fileService } = require('../services');
const fs = require('fs');
const fileCompressionQueue = require('../queues/fileCompression.queue');
const logger = require('../config/logger');

const uploadFile = catchAsync(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'No file uploaded',
    });
  }

  const filePath = fileService.getFilePath(req.file.filename);

  // Add compression job to queue if it's an image file
  if (fileService.isImage(req.file.mimetype)) {
    try {
      await fileCompressionQueue.add(
        'compress-image',
        {
          filePath,
          mimetype: req.file.mimetype,
          filename: req.file.filename,
          options: {
            maxWidth: 1920,
            maxHeight: 1080,
          },
        },
        {
          jobId: `compress-${req.file.filename}-${Date.now()}`,
        },
      );
    } catch (error) {
      // Log error but don't fail the upload
      logger.error('Failed to add compression job to queue:', error.message);
    }
  }

  const response = {
    success: true,
    message:
      'File uploaded successfully. Compression will be processed in the background.',
    filePath: `uploads/${req.file.filename}`,
    filename: req.file.filename,
    originalSize: req.file.size,
    compressionStatus: fileService.isImage(req.file.mimetype)
      ? 'queued'
      : 'not_applicable',
  };

  res.status(200).json(response);
});

const getFiles = catchAsync(async (req, res) => {
  const files = await fileService.getFiles();
  res.status(200).json({
    success: true,
    count: files.length,
    data: files,
  });
});

const getFile = catchAsync(async (req, res) => {
  const filename = req.params.filename;

  // Check if file exists
  if (!fileService.fileExists(filename)) {
    return res.status(404).json({
      success: false,
      message: 'File not found',
    });
  }

  const filePath = fileService.getFilePath(filename);
  const fileInfo = await fileService.getFileInfo(filename);

  // Set appropriate headers
  res.setHeader('Content-Type', 'application/octet-stream');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${encodeURIComponent(fileInfo.filename)}"`,
  );
  res.setHeader('Content-Length', fileInfo.size);

  // Create read stream and pipe to response
  const fileStream = fs.createReadStream(filePath);

  fileStream.on('error', (error) => {
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Error reading file',
        error: error.message,
      });
    }
  });

  fileStream.pipe(res);
});

const deleteFile = catchAsync(async (req, res) => {
  const deleted = await fileService.deleteFile(req.params.filename);
  if (!deleted) {
    return res.status(404).json({
      success: false,
      message: 'File not found',
    });
  }
  res.status(200).json({
    success: true,
    message: 'File deleted successfully',
  });
});

module.exports = {
  uploadFile,
  getFiles,
  getFile,
  deleteFile,
};
