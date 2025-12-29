const expressLoader = require('./express');
const mongooseLoader = require('./mongoose');
const logger = require('../config/logger');
const subscribers = require('../subscribers');
const EventEmitter = require('../utils/EventEmitter');
const fs = require('fs');
// File compression worker starts automatically when imported
require('../workers/fileCompression.worker');

module.exports = async (app) => {
  await mongooseLoader();
  logger.info('MongoDB connected');
  await expressLoader(app);
  logger.info('Express app initiated');
  Object.keys(subscribers).forEach((eventName) => {
    EventEmitter.on(eventName, subscribers[eventName]);
  });
  logger.info('Subscribers initialized');

  // File compression worker starts automatically when imported
  logger.info('File compression worker initialized');

  // Create uploads directory if it doesn't exist
  fs.access('uploads/', fs.constants.F_OK, (accessErr) => {
    if (accessErr) {
      fs.mkdir('uploads/', (mkdirErr) => {
        if (mkdirErr) {
          logger.error('Failed to create uploads directory:', mkdirErr);
        }
      });
    }
  });
};
