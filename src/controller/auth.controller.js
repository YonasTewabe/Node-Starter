const catchAsync = require('../utils/catchAsync');
const { userService, tokenService, authService } = require('../services');

const register = catchAsync(async (req, res) => {
  const user = await userService.createUser(req.body);
  res.status(201).json({ user });
});

const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  const { user } = await authService.login(
    email,
    password,
    req.connection.remoteAddress,
  );
  const token = await tokenService.generateAuthTokens(user._id || user.id);
  res.status(201).json({ user, token });
});

const refreshToken = catchAsync(async (req, res) => {
  const tokens = await authService.refreshAuthToken(req.body.refreshToken);
  res.status(201).json({ ...tokens });
});

module.exports = { register, login, refreshToken };
