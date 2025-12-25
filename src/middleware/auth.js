const passport = require('passport');
const ApiError = require('../utils/ApiError');

const verifyCallback = (req, resolve, reject) => async (error, user) => {
  if (error || !user) {
    return reject(new ApiError(401, 'Please authenticate'));
  }
  req.user = user;
  resolve();
};

const auth = async (req, res, next) => {
  return new Promise((resolve, reject) => {
    passport.authenticate(
      'jwt',
      { session: false },
      verifyCallback(req, resolve, reject),
    )(req, res, next);
  })
    .then(() => next())
    .catch((err) => next(err));
};

module.exports = auth;
