const Joi = require("joi");
 
const validateGetBillDetails = (requestData) => {
  const getBillDetailsSchema = Joi.object({
    operatorId: Joi.string().trim().required().messages({
      "string.base": "Operator ID must be a string.",
      "string.empty": "Operator ID is required.",
      "any.required": "Operator ID is required.",
    }),
    canumber: Joi.string()
      .pattern(/^\d+$/) // Only allow numeric values
      .required()
      .messages({
        "string.base": "Consumer number must be a string.",
        "string.pattern.base": "Consumer number must be numeric.",
        "string.empty": "Consumer number is required.",
        "any.required": "Consumer number is required.",
      }),
    mode: Joi.string().valid("online", "offline").required().messages({
      "string.base": "Mode must be a string.",
      "any.only": "Mode must be either 'online' or 'offline'.",
      "string.empty": "Mode is required.",
      "any.required": "Mode is required.",
    }),
    ad1: Joi.string().trim().required().messages({
      "string.base": "Additional data (ad1) must be a string.",
      "string.empty": "Additional data (ad1) is required.",
      "any.required": "Additional data (ad1) is required.",
    }),
  });

  const { error } = getBillDetailsSchema.validate(requestData, {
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

const validatepayElectricityBill = (requestData) => {
  const payElectricityBillSchema = Joi.object({
    BillType: Joi.string()
      .valid("Electricity", "Water", "Gas")
      .required()
      .messages({
        "string.base": "BillType must be a string.",
        "any.only": "BillType must be one of 'electricity', 'Water', or 'Gas'.",
        "any.required": "BillType is required.",
      }),
    operator: Joi.string().trim().required().messages({
      "string.base": "Operator ID must be a string.",
      "string.empty": "Operator ID is required.",
      "any.required": "Operator ID is required.",
    }),
    canumber: Joi.string()
      .pattern(/^\d+$/) // Only allow numeric values
      .required()
      .messages({
        "string.base": "Consumer number must be a string.",
        "string.pattern.base": "Consumer number must be numeric.",
        "string.empty": "Consumer number is required.",
        "any.required": "Consumer number is required.",
      }),
    mode: Joi.string().valid("online", "offline").required().messages({
      "string.base": "Mode must be a string.",
      "any.only": "Mode must be either 'online' or 'offline'.",
      "string.empty": "Mode is required.",
      "any.required": "Mode is required.",
    }),

    amount: Joi.number().required().messages({
      "number.base": "Amount must be a number.",
      "any.required": "Amount is required.",
    }),
    referenceid: Joi.string().required().messages({
      "string.base": "Reference ID must be a string.",
      "string.empty": "Reference ID is required.",
      "any.required": "Reference ID is required.",
    }),
    latitude: Joi.string()
      .pattern(/^[-+]?[0-9]*\.?[0-9]+$/) // Pattern to match latitude values
      .required()
      .messages({
        "string.base": "Latitude must be a string.",
        "string.pattern.base": "Latitude must be a valid decimal value.",
        "string.empty": "Latitude is required.",
        "any.required": "Latitude is required.",
      }),
    longitude: Joi.string()
      .pattern(/^[-+]?[0-9]*\.?[0-9]+$/) // Pattern to match longitude values
      .required()
      .messages({
        "string.base": "Longitude must be a string.",
        "string.pattern.base": "Longitude must be a valid decimal value.",
        "string.empty": "Longitude is required.",
        "any.required": "Longitude is required.",
      }),
    bill_fetch: Joi.object({
      billAmount: Joi.number().required().messages({
        "number.base": "Bill amount must be a number.",
        "any.required": "Bill amount is required.",
      }),
      billnetamount: Joi.number().required().messages({
        "number.base": "Bill net amount must be a number.",
        "any.required": "Bill net amount is required.",
      }),
      billdate: Joi.string().required().messages({
        "string.base": "Bill date must be a string.",
        "string.empty": "Bill date is required.",
        "any.required": "Bill date is required.",
      }),
      dueDate: Joi.string().required().messages({
        "string.base": "Due date must be a string.",
        "string.empty": "Due date is required.",
        "any.required": "Due date is required.",
      }),
      cellNumber: Joi.string().pattern(/^\d+$/).required().messages({
        "string.base": "Cell number must be a string.",
        "string.pattern.base": "Cell number must be numeric.",
        "string.empty": "Cell number is required.",
        "any.required": "Cell number is required.",
      }),
      userName: Joi.string().required().messages({
        "string.base": "User name must be a string.",
        "string.empty": "User name is required.",
        "any.required": "User name is required.",
      }),
    }).required(),
  });

  const { error } = payElectricityBillSchema.validate(requestData, {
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

const validategetLpgBillDetails = (requestData) => {
  const getLpgBillSchema = Joi.object({
    operatorId: Joi.string().required().messages({
      "string.base": "Operator ID must be a string.",
      "string.empty": "Operator ID is required.",
      "any.required": "Operator ID is required.",
    }),
    canumber: Joi.string()
      .pattern(/^\d+$/) // Only allow numeric values
      .required()
      .messages({
        "string.base": "Consumer number must be a string.",
        "string.pattern.base": "Consumer number must be numeric.",
        "string.empty": "Consumer number is required.",
        "any.required": "Consumer number is required.",
      }),
    mode: Joi.string().valid("online", "offline").required().messages({
      "string.base": "Mode must be a string.",
      "any.only": "Mode must be either 'online' or 'offline'.",
      "string.empty": "Mode is required.",
      "any.required": "Mode is required.",
    }),
    referenceid: Joi.string().required().messages({
      "string.base": "Reference ID must be a string.",
      "string.empty": "Reference ID is required.",
      "any.required": "Reference ID is required.",
    }),
    latitude: Joi.string()
      .pattern(/^[-+]?[0-9]*\.?[0-9]+$/) // Pattern to match latitude values
      .required()
      .messages({
        "string.base": "Latitude must be a string.",
        "string.pattern.base": "Latitude must be a valid decimal value.",
        "string.empty": "Latitude is required.",
        "any.required": "Latitude is required.",
      }),
    longitude: Joi.string()
      .pattern(/^[-+]?[0-9]*\.?[0-9]+$/) // Pattern to match longitude values
      .required()
      .messages({
        "string.base": "Longitude must be a string.",
        "string.pattern.base": "Longitude must be a valid decimal value.",
        "string.empty": "Longitude is required.",
        "any.required": "Longitude is required.",
      }),
    ad1: Joi.string().required().messages({
      "string.base": "Ad1 must be a string.",
      "string.empty": "Ad1 is required.",
      "any.required": "Ad1 is required.",
    }),
    ad2: Joi.string().required().messages({
      "string.base": "Ad2 must be a string.",
      "string.empty": "Ad2 is required.",
      "any.required": "Ad2 is required.",
    }),
    ad3: Joi.string().required().messages({
      "string.base": "Ad3 must be a string.",
      "string.empty": "Ad3 is required.",
      "any.required": "Ad3 is required.",
    }),
    ad4: Joi.string().required().messages({
      "string.base": "Ad4 must be a string.",
      "string.empty": "Ad4 is required.",
      "any.required": "Ad4 is required.",
    }),
  });

  const { error } = getLpgBillSchema.validate(requestData, {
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

const validatepayLpgBill = (requestData) => {
  const payLpgBillSchema = Joi.object({
    BillType: Joi.string().valid("LPG Gas").required().messages({
      "string.base": "BillType must be a string.",
      "any.only": "BillType must be 'LPG Gas'.",
      "any.required": "BillType is required.",
    }),
    operator: Joi.string().required().messages({
      "string.base": "Operator ID must be a string.",
      "string.empty": "Operator ID is required.",
      "any.required": "Operator ID is required.",
    }),
    canumber: Joi.string()
      .pattern(/^\d+$/) // Only allow numeric values
      .required()
      .messages({
        "string.base": "Consumer number must be a string.",
        "string.pattern.base": "Consumer number must be numeric.",
        "string.empty": "Consumer number is required.",
        "any.required": "Consumer number is required.",
      }),
    referenceid: Joi.string().required().messages({
      "string.base": "Reference ID must be a string.",
      "string.empty": "Reference ID is required.",
      "any.required": "Reference ID is required.",
    }),
    ad1: Joi.number().required().messages({
      "number.base": "Ad1 must be a number.",
      "any.required": "Ad1 is required.",
    }),
    ad2: Joi.number().required().messages({
      "number.base": "Ad2 must be a number.",
      "any.required": "Ad2 is required.",
    }),
    ad3: Joi.number().required().messages({
      "number.base": "Ad3 must be a number.",
      "any.required": "Ad3 is required.",
    }),
    amount: Joi.number().required().messages({
      "number.base": "Amount must be a number.",
      "any.required": "Amount is required.",
    }),
  });

  const { error } = payLpgBillSchema.validate(requestData, {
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

const validategetLicBillDetails = (requestData) => {
  const getBillDetailsSchema = Joi.object({
    canumber: Joi.string()
      .pattern(/^\d+$/) // Only allow numeric values
      .required()
      .messages({
        "string.base": "Consumer number must be a string.",
        "string.pattern.base": "Consumer number must be numeric.",
        "string.empty": "Consumer number is required.",
        "any.required": "Consumer number is required.",
      }),
    mode: Joi.string().valid("online", "offline").required().messages({
      "string.base": "Mode must be a string.",
      "any.only": "Mode must be either 'online' or 'offline'.",
      "string.empty": "Mode is required.",
      "any.required": "Mode is required.",
    }),
    ad1: Joi.string().trim().required().messages({
      "string.base": "Additional data (ad1) must be a string.",
      "string.empty": "Additional data (ad1) is required.",
      "any.required": "Additional data (ad1) is required.",
    }),
    ad2: Joi.string().trim().required().messages({
      "string.base": "Additional data (ad2) must be a string.",
      "string.empty": "Additional data (ad2) is required.",
      "any.required": "Additional data (ad2) is required.",
    }),
  });

  const { error } = getBillDetailsSchema.validate(requestData, {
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

const validatepayLicBillResponse = (requestData) => {
  const getBillDetailsSchema = Joi.object({
    operator: Joi.string().required().messages({
      "string.base": "Operator ID must be a string.",
      "string.empty": "Operator ID is required.",
      "any.required": "Operator ID is required.",
    }),
    BillType: Joi.string().valid('Insurance').required().messages({
      "string.base": "Bill Type must be a string.",
      "any.only": "Bill Type must be 'Insurance'.",
      "string.empty": "Bill Type is required.",
      "any.required": "Bill Type is required.",
    }),
   
    canumber: Joi.string()
      .pattern(/^\d+$/) // Only allow numeric values
      .required()
      .messages({
        "string.base": "Consumer number must be a string.",
        "string.pattern.base": "Consumer number must be numeric.",
        "string.empty": "Consumer number is required.",
        "any.required": "Consumer number is required.",
      }),
    mode: Joi.string().valid("online", "offline").required().messages({
      "string.base": "Mode must be a string.",
      "any.only": "Mode must be either 'online' or 'offline'.",
      "string.empty": "Mode is required.",
      "any.required": "Mode is required.",
    }),
    amount: Joi.string()
      .pattern(/^\d+(\.\d{1,2})?$/) // Numeric value with optional decimal
      .required()
      .messages({
        "string.base": "Amount must be a string.",
        "string.pattern.base": "Amount must be a valid number with up to two decimal places.",
        "string.empty": "Amount is required.",
        "any.required": "Amount is required.",
      }),
    ad1: Joi.string().trim().email().required().messages({
      "string.base": "Additional data (ad1) must be a string.",
      "string.email": "Additional data (ad1) must be a valid email address.",
      "string.empty": "Additional data (ad1) is required.",
      "any.required": "Additional data (ad1) is required.",
    }),
    ad2: Joi.string().trim().isoDate().required().messages({
      "string.base": "Additional data (ad2) must be a string.",
      "string.isoDate": "Additional data (ad2) must be a valid date in ISO format.",
      "string.empty": "Additional data (ad2) is required.",
      "any.required": "Additional data (ad2) is required.",
    }),
    latitude: Joi.number().required().messages({
      "number.base": "Latitude must be a number.",
      "any.required": "Latitude is required.",
    }),
    longitude: Joi.number().required().messages({
      "number.base": "Longitude must be a number.",
      "any.required": "Longitude is required.",
    }),
    bill_fetch: Joi.object({
      billNumber: Joi.string().required().messages({
        "string.base": "Bill number must be a string.",
        "string.empty": "Bill number is required.",
        "any.required": "Bill number is required.",
      }),
      billAmount: Joi.string()
        .pattern(/^\d+(\.\d{1,2})?$/) // Numeric value with optional decimal
        .required()
        .messages({
          "string.base": "Bill amount must be a string.",
          "string.pattern.base": "Bill amount must be a valid number with up to two decimal places.",
          "string.empty": "Bill amount is required.",
          "any.required": "Bill amount is required.",
        }),
      billnetamount: Joi.string()
        .pattern(/^\d+(\.\d{1,2})?$/) // Numeric value with optional decimal
        .required()
        .messages({
          "string.base": "Bill net amount must be a string.",
          "string.pattern.base": "Bill net amount must be a valid number with up to two decimal places.",
          "string.empty": "Bill net amount is required.",
          "any.required": "Bill net amount is required.",
        }),
      billdate: Joi.string().trim().required().messages({
        "string.base": "Bill date must be a string.",
        "string.isoDate": "Bill date must be a valid date in ISO format.",
        "string.empty": "Bill date is required.",
        "any.required": "Bill date is required.",
      }),
      cellNumber: Joi.string()
      .pattern(/^[A-Z]{2}[0-9]{2}[A-Z]{2}[0-9]{4}$/)
      .required()
      .messages({
        "string.base": "Cell Number must be a string.",
        "string.empty": "Cell Number is required.",
        "string.pattern.base": "Cell Number must follow the format 'DL12CB4685' (e.g., two letters, two digits, two letters, four digits).",
        "any.required": "Cell Number is required.",
      }),
      dueFrom: Joi.string().trim().isoDate().required().messages({
        "string.base": "Due From date must be a string.",
        "string.isoDate": "Due From must be a valid date in ISO format.",
        "string.empty": "Due From date is required.",
        "any.required": "Due From date is required.",
      }),
      dueTo: Joi.string().trim().isoDate().required().messages({
        "string.base": "Due From date must be a string.",
        "string.isoDate": "Due From must be a valid date in ISO format.",
        "string.empty": "Due From date is required.",
        "any.required": "Due From date is required.",
      }),
    }),
  });

  const { error } = getBillDetailsSchema.validate(requestData, {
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
  validateGetBillDetails,
  validatepayElectricityBill,
  validategetLpgBillDetails,
  validatepayLpgBill,
  validategetLicBillDetails ,
  validatepayLicBillResponse
};
