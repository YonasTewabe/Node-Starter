const userService = require('./user.service');
const ApiError = require('../utils/ApiError');
const tokenService = require('./token.service');
const { tokenTypes } = require('../config/tokens');
const { RateLimiterMongo } = require('rate-limiter-flexible');
const mongoose = require('mongoose');
const config = require('../config/config');

const login = async (email, password, ipAddr) => {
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

  const user = await userService.getUserByEmail(email);
  if (!user || !(await user.isPasswordCorrect(password))) {
    try {
      const promises = [slowerBruteLimiter.consume(ipAddr)];
      if (user) {
        promises.push(
          emailIpBruteLimiter.consume(`${email}_${ipAddr}`),
          emailBruteLimiter.consume(email),
        );
      }
      await Promise.all(promises);
    } catch {
      throw new ApiError(429, 'Too Many Requests');
    }
    throw new ApiError(400, 'Invalid email or password');
  }
  return { user };
};

const refreshAuthToken = async (refreshToken) => {
  const refreshTokenDoc = await tokenService.verifyToken(
    refreshToken,
    tokenTypes.REFRESH,
  );
  const user = await userService.getUserById(refreshTokenDoc.user);
  if (!user) {
    throw new ApiError(400, 'User not found');
  }
  await tokenService.removeToken(refreshTokenDoc);
  return tokenService.generateAuthTokens(user._id || user.id);
};
module.exports = { login, refreshAuthToken };
