const express = require('express');
const config = require('./config/config');
const http = require('http');
const logger = require('./config/logger');
const loader = require('./loaders');

let server;

const exitHandler = () => {
  if (server) {
    server.close(() => {
      logger.info('Server closed');
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
};

const uncaughtExceptionHandler = (error) => {
  logger.error(error);
  exitHandler();
};

const startServer = async () => {
  const app = express();
  await loader(app);
  const httpServer = http.createServer(app);
  server = httpServer.listen(config.port, () => {
    logger.info(`Server is running on http://localhost:${config.port}`);
  });

  process.on('uncaughtException', uncaughtExceptionHandler);
  process.on('unhandledRejection', uncaughtExceptionHandler);
  process.on('SIGTERM', () => {
    logger.info('SIGTERM received');
    if (server) {
      server.close();
    }
  });
};

startServer();
