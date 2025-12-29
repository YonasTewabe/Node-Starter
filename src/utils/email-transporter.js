const nodemailer = require('nodemailer');
const config = require('../config/config');
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: config.email.user,
    pass: config.email.password,
  },
});

module.exports = transporter;
