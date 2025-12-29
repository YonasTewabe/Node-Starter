const { Worker } = require('bullmq');
const { fileService } = require('../services');
const logger = require('../config/logger');
const config = require('../config/config');

const connection = {
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password,
};

const fileCompressionWorker = new Worker(
  'file-compression',
  async (job) => {
    const { filePath, mimetype, options } = job.data;

    logger.info(`Processing compression job for file: ${filePath}`);

    try {
      // Only compress if it's an image
      if (!fileService.isImage(mimetype)) {
        logger.info(`File ${filePath} is not an image, skipping compression`);
        return { skipped: true, reason: 'Not an image file' };
      }

      // Compress the image
      const result = await fileService.compressImage(filePath, options || {});

      logger.info(
        `Compression completed for ${filePath}. Saved ${result.savedBytes} bytes (${result.compressionRatio}% reduction)`,
      );

      return {
        success: true,
        ...result,
      };
    } catch (error) {
      logger.error(`Compression failed for ${filePath}: ${error.message}`);
      throw error;
    }
  },
  {
    connection,
    concurrency: 5, // Process up to 5 jobs concurrently
    limiter: {
      max: 10, // Max 10 jobs
      duration: 1000, // Per second
    },
  },
);

// Worker event handlers
fileCompressionWorker.on('completed', (job) => {
  logger.info(`Job ${job.id} completed successfully`);
});

fileCompressionWorker.on('failed', (job, err) => {
  logger.error(`Job ${job.id} failed: ${err.message}`);
});

fileCompressionWorker.on('error', (err) => {
  logger.error(`Worker error: ${err.message}`);
});

module.exports = fileCompressionWorker;

