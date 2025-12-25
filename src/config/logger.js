const winston = require('winston');
const { format, createLogger, transports } = winston;
const { printf, combine, timestamp, colorize, uncolorize } = format;
const config = require('./config');

const winsonFormat = printf((info) => {
  const { level, message, timestamp, stack } = info;
  return `${timestamp} ${level}: ${stack || message}`;
});
const logger = createLogger(
  {
    level: config.env === 'development' ? 'debug' : 'info',
    format: combine(
      timestamp(),
      winsonFormat,
      config.env === 'development' ? colorize() : uncolorize(),
    ),

    transports: [new transports.Console()],
  },
  {},
);
module.exports = logger;
