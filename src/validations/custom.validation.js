const validator = require('validator');
const password = (value, helpers) => {
  if (value.length < 8) {
    return helpers.message('Password must be at least 8 characters long');
  }
  if (!value.match(/[a-z]/)) {
    return helpers.message(
      'Password must contain at least one lowercase letter',
    );
  }
  if (!value.match(/[A-Z]/)) {
    return helpers.message(
      'Password must contain at least one uppercase letter',
    );
  }
  if (!value.match(/[0-9]/)) {
    return helpers.message('Password must contain at least one number');
  }
  if (!validator.isStrongPassword(value)) {
    return helpers.message('Password is not strong');
  }
  return value;
};

module.exports = { password };
