const ApiError = require('../utils/ApiError');
const { RateLimiterMongo } = require('rate-limiter-flexible');
const mongoose = require('mongoose');
const config = require('../config/config');
const rateLimiterOptions = {
  storeClient: mongoose.connection,
  dbName: 'blog',
  blockDuration: 60 * 60 * 24,
};

const emailIpBruteLimiter = new RateLimiterMongo({
  ...rateLimiterOptions,
  points: config.rateLimit.maxAttemptsByIpUsername,
  duration: 60 * 10,
});

const slowerBruteLimiter = new RateLimiterMongo({
  ...rateLimiterOptions,
  points: config.rateLimit.maxAttemptsPerDay,
  duration: 60 * 60 * 24,
});

const emailBruteLimiter = new RateLimiterMongo({
  ...rateLimiterOptions,
  points: config.rateLimit.maxAttemptsPerEmail,
  duration: 60 * 10,
});

const authLimiter = async (req, res, next) => {
  try {
    const ipAddr = req.connection.remoteAddress || req.ip;
    const emailIpKey = `${req.body.email}_${ipAddr}`;

    const [slowerBruteRes, emailIpRes, emailBruteRes] = await Promise.all([
      slowerBruteLimiter.get(ipAddr),
      emailIpBruteLimiter.get(emailIpKey),
      emailBruteLimiter.get(req.body.email),
    ]);

    let retrySeconds = 0;
    if (
      slowerBruteRes &&
      slowerBruteRes.consumedPoints >= config.rateLimit.maxAttemptsPerDay
    ) {
      retrySeconds = Math.floor(slowerBruteRes.msBeforeNext / 1000) || 1;
    } else if (
      emailIpRes &&
      emailIpRes.consumedPoints >= config.rateLimit.maxAttemptsByIpUsername
    ) {
      retrySeconds = Math.floor(emailIpRes.msBeforeNext / 1000) || 1;
    } else if (
      emailBruteRes &&
      emailBruteRes.consumedPoints >= config.rateLimit.maxAttemptsPerEmail
    ) {
      retrySeconds = Math.floor(emailBruteRes.msBeforeNext / 1000) || 1;
    }

    if (retrySeconds > 0) {
      res.setHeader('Retry-After', String(retrySeconds));
      return next(
        new ApiError(
          429,
          `Too Many Requests. Retry in ${retrySeconds} seconds.`,
        ),
      );
    }
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { authLimiter };
