const { Queue } = require('bullmq');
const config = require('../config/config');

const connection = {
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password,
};

const fileCompressionQueue = new Queue('file-compression', {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: {
      age: 3600, // Keep completed jobs for 1 hour
      count: 1000, // Keep max 1000 completed jobs
    },
    removeOnFail: {
      age: 24 * 3600, // Keep failed jobs for 24 hours
    },
  },
});

module.exports = fileCompressionQueue;
