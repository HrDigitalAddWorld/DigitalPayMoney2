const Joi = require("joi");
 
const validatechangePasswordUser = (requestData) => {
  const changePassUserSchema = Joi.object({
    userId: Joi.number().required().messages({
      "string.base": "User ID must be a string.",
      "string.empty": "User ID is required.",
      "any.required": "User ID is required.",
    }),
    // Validate password (minimum 6 characters)
    newPassword: Joi.string().min(6).trim().required().messages({
        "string.base": "Password must be a string.",
        "string.empty": "Password is required.",
        "any.required": "Password is required.",
        "string.min": "Password must be at least 6 characters.",
      }),
  });

  const { error } = changePassUserSchema.validate(requestData, {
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




module.exports = { validatechangePasswordUser };