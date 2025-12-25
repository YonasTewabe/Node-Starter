const expressLoader = require('./express');
const mongooseLoader = require('./mongoose');
const logger = require('../config/logger');

module.exports = async (app) => {
  await mongooseLoader();
  logger.info('MongoDB connected');
  await expressLoader(app);
  logger.info('Express app initiated');
};
