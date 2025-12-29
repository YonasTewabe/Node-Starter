const joi = require('joi');

const envVarSchema = joi
  .object({
    PORT: joi.number().positive().default(3000),
    DB_CONNECTION: joi.string().required(),
    REDIS_HOST: joi.string().default('localhost'),
    REDIS_PORT: joi.number().positive().default(6379),
    REDIS_PASSWORD: joi.string().allow('').optional(),
  })
  .unknown();

module.exports = { envVarSchema };
