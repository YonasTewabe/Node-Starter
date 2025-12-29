const transporter = require('../utils/email-transporter');
const config = require('../config/config');

const signUp = async (user) => {
  const mail = await transporter.sendMail({
    from: config.email.user,
    to: user.email,
    subject: 'Welcome to our app',
    text: `Welcome to our app, ${user.name}`,
  });
};

module.exports = {
  'user:signUp': signUp,
};
