const expressLoader = require('./express');
const mongooseLoader = require('./mongoose');
const logger = require('../config/logger');
const subscribers = require('../subscribers');
const EventEmitter = require('../utils/EventEmitter');

module.exports = async (app) => {
  await mongooseLoader();
  logger.info('MongoDB connected');
  await expressLoader(app);
  logger.info('Express app initiated');
  Object.keys(subscribers).forEach((eventName) => {
    EventEmitter.on(eventName, subscribers[eventName]);
  });
  logger.info('Subscribers initialized');
};
