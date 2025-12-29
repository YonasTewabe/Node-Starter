const { User } = require('../models');
const ApiError = require('../utils/ApiError');
const EventEmitter = require('../utils/EventEmitter');

const createUser = async (userBody) => {
  if (await User.isEmailTaken(userBody.email)) {
    throw new ApiError(400, 'Email already exists');
  }
  const user = await User.create(userBody);
  EventEmitter.emit('user:signUp', user);

  return { user };
};

const getUserByEmail = async (email) => {
  return await User.findOne({ email });
};

const getUserById = async (id) => {
  return await User.findById(id);
};

module.exports = { createUser, getUserByEmail, getUserById };
