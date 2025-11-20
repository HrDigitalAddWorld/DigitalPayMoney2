const Joi = require("joi");

const validateFastagData = (requestData) => {
  const fastagSchema = Joi.object({
    BillType: Joi.string().valid("Fastag").required().messages({
      "any.only": "BillType must be 'Fastag'.",
      "any.required": "BillType is required.",
    }),
    bankId: Joi.string().pattern(/^\d+$/).required().messages({
      "string.pattern.base": "Bank ID must be a valid numeric string.",
      "string.empty": "Bank ID is required.",
      "any.required": "Bank ID is required.",
    }),
    vehicleNumber: Joi.string().min(6).required().messages({
      "string.base": "Vehicle Number must be a string.",
      "string.empty": "Vehicle Number is required.",
      "string.min": "Vehicle Number must be at least 6 characters long.",
      "any.required": "Vehicle Number is required.",
    }),
    amount: Joi.number().positive().required().messages({
      "number.base": "Amount must be a number.",
      "number.positive": "Amount must be a positive value.",
      "any.required": "Amount is required.",
    }),
    bill_fetch: Joi.object({
      billAmount: Joi.number().positive().required().messages({
        "number.base": "Bill Amount must be a number.",
        "number.positive": "Bill Amount must be a positive value.",
        "any.required": "Bill Amount is required.",
      }),
      billnetamount: Joi.number().positive().required().messages({
        "number.base": "Bill Net Amount must be a number.",
        "number.positive": "Bill Net Amount must be a positive value.",
        "any.required": "Bill Net Amount is required.",
      }),
      dueDate: Joi
        .required()
        .messages({
          "date.base": "Due Date must be a valid date.",
          "date.format": "Due Date must be in the correct ISO format (YYYY-MM-DD).",
          "any.required": "Due Date is required.",
        }),
      maxBillAmount: Joi.number().positive().required().messages({
        "number.base": "Max Bill Amount must be a number.",
        "number.positive": "Max Bill Amount must be a positive value.",
        "any.required": "Max Bill Amount is required.",
      }),
      cellNumber: Joi.string().min(6).required().messages({
        "string.base": "Cell Number must be a string.",
        "string.empty": "Cell Number is required.",
        "string.min": "Cell Number must be at least 6 characters long.",
        "any.required": "Cell Number is required.",
      }),
      userName: Joi.string().min(3).required().messages({
        "string.base": "User Name must be a string.",
        "string.empty": "User Name is required.",
        "string.min": "User Name must be at least 3 characters long.",
        "any.required": "User Name is required.",
      }),
    }).required(),
  });

  const { error } = fastagSchema.validate(requestData, {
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

module.exports = {
  validateFastagData,
};
