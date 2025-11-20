const Joi = require("joi");

const validateMerchantUsersList = (requestData) => {
  const merchantUsersSchema = Joi.object({
    intId: Joi.number().required().integer().min(1).messages({
      "number.base": `"intId" should be a type of 'number'`,
      "number.integer": `"intId" should be an integer`,
      "number.min": `"intId" should be a positive number greater than 0`,
    }),
  });

  const { error } = merchantUsersSchema.validate(requestData, {
    abortEarly: false,
    convert: false,
  });

  if (error) {
    const message = error.details.map((el) => el.message).join("\n");
    return {
      isValid: false,
      message,
    };
  }
  return { isValid: true };
};

module.exports = { validateMerchantUsersList };
