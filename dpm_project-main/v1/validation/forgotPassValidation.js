const Joi = require("joi");

// ==================
// 1️⃣ Change Password Validation
// ==================
const validateForgotChangePasswordUser = (requestData) => {
  const changePassUserSchema = Joi.object({
    email: Joi.string().email().trim().required().messages({
      "string.email": "Email must be a valid email address.",
      "string.empty": "Email is required.",
      "any.required": "Email is required.",
    }),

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
    return {
      isValid: false,
      message: error.details.map((e) => e.message).join("\n"),
    };
  }

  return { isValid: true };
};

// ==================
// 2️⃣ Send OTP Validation
// ==================
const validateUserRegistersendOtp = (requestData) => {
  const schema = Joi.object({
    email: Joi.string().email().trim().required().messages({
      "string.email": "Email must be a valid email address.",
      "string.empty": "Email is required.",
      "any.required": "Email is required.",
    }),
  });

  const { error } = schema.validate(requestData, {
    abortEarly: false,
    convert: false,
  });

  if (error) {
    return {
      isValid: false,
      message: error.details.map((e) => e.message).join("\n"),
    };
  }

  return { isValid: true };
};

// ==================
// 3️⃣ Verify OTP Validation
// ==================
const validateUserRegisterverifyOtp = (requestData) => {
  const schema = Joi.object({
    email: Joi.string().email().trim().required().messages({
      "string.email": "Email must be a valid email address.",
      "string.empty": "Email is required.",
      "any.required": "Email is required.",
    }),

    otp: Joi.string()          // OTP should always be string
      .length(6)               // 6 digits only
      .required()
      .messages({
        "string.base": "OTP must be a string.",
        "string.empty": "OTP is required.",
        "any.required": "OTP is required.",
        "string.length": "OTP must be exactly 6 digits.",
      }),
  });

  const { error } = schema.validate(requestData, {
    abortEarly: false,
    convert: false,
  });

  if (error) {
    return {
      isValid: false,
      message: error.details.map((e) => e.message).join("\n"),
    };
  }

  return { isValid: true };
};

module.exports = {
  validateForgotChangePasswordUser,
  validateUserRegistersendOtp,
  validateUserRegisterverifyOtp,
};
