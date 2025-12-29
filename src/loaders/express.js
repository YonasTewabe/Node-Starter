const express = require('express');
const blogRouter = require('../routes/blog.route');
const authRouter = require('../routes/auth.route');
const fileRouter = require('../routes/file.route');
const { errorHandler, errorConverter } = require('../middleware/error');
const ApiError = require('../utils/ApiError');
const morgan = require('../config/morgan');
const passport = require('passport');
const { jwtStrategy } = require('../config/passport');
const { xss } = require('express-xss-sanitizer');
const helmet = require('helmet');
const { csp, env } = require('../config/config');
const mongoSanitize = require('../middleware/sanitize');
const cors = require('cors');

module.exports = async (app) => {
  // jwt authentication
  app.use(passport.initialize());
  passport.use('jwt', jwtStrategy);

  app.use(express.json());

  // Security middleware
  app.use(xss());
  app.use(helmet({ contentSecurityPolicy: { ...csp, reportOnly: true } }));
  app.use(mongoSanitize());
  if (env === 'production') {
    app.use(cors({ origin: 'url' }));
  } else {
    app.use(cors());
  }

  // HTTP request logging
  app.use(morgan.successHandler);
  app.use(morgan.errorHandler);

  // Mount application routes
  app.use(blogRouter);
  app.use(authRouter);
  app.use(fileRouter);

  // Handle 404 errors
  app.use((req, res, next) => {
    next(new ApiError(404, 'Not Found'));
  });

  // Error handling middleware
  app.use(errorConverter);
  app.use(errorHandler);

  return app;
};
