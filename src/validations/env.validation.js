const joi = require('joi');

const envVarSchema = joi
  .object({
    PORT: joi.number().positive().default(3000),
    DB_CONNECTION: joi.string().required(),
  })
  .unknown();

module.exports = { envVarSchema };
