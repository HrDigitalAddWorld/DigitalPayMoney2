const { default: axios } = require("axios");
const {
  validatepostmobileRecharge,
  validategetOperatorOrCircleData,
  validateGetBrowserPlan,
} = require("../validation/rechargeValidation");
const {
  createJWTforSprintApi,
  generateReferenceId,
} = require("../services/common");
const {
  mobileDeatailsIndb,
  updateMobileStatus,
  getRechargeTransitionDataIndb,
} = require("../services/rechargeService");
const { getUserBalanceInDb } = require("../services/getPaymentsServices");
const { emitEvent } = require("../socket/socketServer");
const RechargeBaseUrl = process.env.sprint_baseUrl;

// API Endpoints
const getoperatorName = async (req, res) => {
  try {
    const token = createJWTforSprintApi();
    const options = {
      method: "POST",
      url: `${RechargeBaseUrl}/recharge/recharge/getoperator`,
      headers: {
        accept: "application/json",
        Token: token,
        "Content-Type": "application/json",
        Authorisedkey: process.env.sprint_Authorisedkey,
      },
    };

    const response = await axios.request(options);
    return res.success({
      success: true,
      message: "Operator name retrieved successfully.",
      data: response.data,
    });
  } catch (error) {
    console.error({
      message: error.message,
      functionName: "getoperatorName",
      fileName: "rechargeController",
      stack: error.stack,
      response: error.response ? error.response.data : null,
    });
    return res.internalServerError({
      message:
        error.response?.data?.message || "Failed to retrieve operator name.",
    });
  }
};

const postmobileRecharge = async (req, res) => {
  try {
    const { operatorId, phoneNumber, amount, operator } = req.body;
    const { id } = req._user;
    // console.log(req.body);
    // let validateRequest = validatepostmobileRecharge(req.body);

    // if (!validateRequest.isValid) {
    //   return res.validationError({
    //     message: `Invalid values in parameters, ${validateRequest.message}`,
    //   });
    // }

    const newReferenceId = generateReferenceId();
    const token = createJWTforSprintApi();
    let dbDataInsertId;

    try {
      // Fetch user's wallet balance
      const getWalletBalance = await getUserBalanceInDb(id);
      const userWalletBalance = getWalletBalance?.data[0]?.balance || 0;

      if (!userWalletBalance || userWalletBalance < amount) {
        return res.badRequest({
          message: "Insufficient wallet balance or invalid user ID.",
        });
      }
    } catch (error) {
      console.error("Error fetch wallet amount from databbase:", error.message);
      return res.internalServerError({
        message: "Error processing fetch wallet amount ",
      });
    }

    const options = {
      method: "POST",
      url: `${RechargeBaseUrl}/recharge/recharge/dorecharge`,
      headers: {
        accept: "application/json",
        Token: token,
        "Content-Type": "application/json",
        Authorisedkey: process.env.sprint_Authorisedkey,
      },
      data: {
        operator: operatorId,
        canumber: phoneNumber,
        amount: amount,
        referenceid: newReferenceId,
      },
    };
    const response = await axios.request(options);
    if (response?.data?.response_code == 1) {
      const data = {
        user_id: id,
        amount: amount,
        operator: operator,
        operatorid: response.data.operatorid,
        MobNo: phoneNumber,
        reference_id: response.data.refid,
        recharge_type: "Mobile",
        status: "completed",
      };

      dbDataInsertId = await mobileDeatailsIndb(data);
      if (dbDataInsertId.status == 400) {
        return res.badRequest({
          message: " error found due to deduct wallet balance  .",
        });
      }
    }
    //  emitEvent("fetchWalletBalance", { message: "New message sent" });
    emitEvent("fetchWalletBalance", { message: "Wallet balance updated." });
    emitEvent("fetchTransHistory", { message: "Transaction history updated." });

    return res.success({
      success: true,
      message:
        response?.data?.message || "Mobile recharge completed successfully.",
      data: response.data,
    });
  } catch (error) {
    console.error({
      message: error.message,
      functionName: "postmobileRecharge",
      fileName: "rechargeController",
      stack: error.stack,
      response: error.response ? error.response.data : null,
    });

    await updateMobileStatus(dbDataInsertId.data, "failed");
    return res.internalServerError({
      message:
        error.response?.data?.message || "Failed to complete mobile recharge.",
    });
  }
};

const postdthRecharge = async (req, res) => {
  try {
    const { selectedOperatorId, subscriberId, amount, operator, rechargeType } =
      req.body;
    // console.log(req._user)
    const { id } = req._user;
    // let validateRequest = validatepostmobileRecharge(req.body);

    // if (!validateRequest.isValid) {
    //   return res.validationError({
    //     message: `Invalid values in parameters, ${validateRequest.message}`,
    //   });
    // }
    const newReferenceId = generateReferenceId();
    const token = createJWTforSprintApi();
    let dbDataInsertId;

    try {
      // Fetch user's wallet balance
      const getWalletBalance = await getUserBalanceInDb(id);
      const userWalletBalance = getWalletBalance?.data[0]?.balance || 0;

      if (!userWalletBalance || userWalletBalance < amount) {
        return res.badRequest({
          message: "Insufficient wallet balance or invalid user ID.",
        });
      }
    } catch (error) {
      console.error("Error fetch wallet amount from databbase:", error.message);
      return res.internalServerError({
        message: "Error processing fetch wallet amount ",
      });
    }

    const options = {
      method: "POST",
      url: `${RechargeBaseUrl}/recharge/recharge/dorecharge`,
      headers: {
        accept: "application/json",
        Token: token,
        "Content-Type": "application/json",
        Authorisedkey: process.env.sprint_Authorisedkey,
      },
      data: {
        operator: selectedOperatorId,
        canumber: subscriberId,
        amount: amount,
        referenceid: newReferenceId,
      },
    };

    const response = await axios.request(options);
    if (response?.data?.response_code == 1) {
      const data = {
        user_id: id,
        amount: amount,
        operator: operator,
        operatorid: response.data.operatorid,
        MobNo: subscriberId,
        reference_id: response.data.refid,
        recharge_type: rechargeType,
        status: "completed",
      };

      dbDataInsertId = await mobileDeatailsIndb(data);
      if (dbDataInsertId.status == 400) {
        return res.badRequest({
          message: " error found due to deduct wallet balance  .",
        });
      }
    }
    //  emitEvent("fetchWalletBalance", { message: "New message sent" });
    emitEvent("fetchWalletBalance", { message: "Wallet balance updated." });
    emitEvent("fetchTransHistory", { message: "Transaction history updated." });

    return res.success({
      success: true,
      message: "DTH recharge completed successfully.",
      data: response.data,
    });
  } catch (error) {
    console.error({
      message: error.message,
      functionName: "postdthRecharge",
      fileName: "rechargeController",
      stack: error.stack,
      response: error.response ? error.response.data : null,
    });
    await updateMobileStatus(dbDataInsertId, "failed");
    return res.internalServerError({
      message:
        error.response?.data?.message || "Failed to complete mobile recharge.",
    });
  }
};

const getOperatorOrCircleData = async (req, res) => {
  try {
    const { phoneNumber } = req.body;

    if (!phoneNumber) {
      return res.badRequest({
        message: "Missing required field: phoneNumber.",
      });
    }
    let validateRequest = validategetOperatorOrCircleData(req.body);

    if (!validateRequest.isValid) {
      return res.validationError({
        message: `Invalid values in parameters, ${validateRequest.message}`,
      });
    }

    const token = createJWTforSprintApi();
    const options = {
      method: "POST",
      url: `${RechargeBaseUrl}/recharge/hlrapi/hlrcheck`,
      headers: {
        accept: "application/json",
        Token: token,
        "Content-Type": "application/json",
        Authorisedkey: process.env.sprint_Authorisedkey,
      },
      data: { number: phoneNumber, type: "mobile" },
    };

    const response = await axios.request(options);

    return res.success({
      success: true,
      message: "Operator and circle data retrieved successfully.",
      data: response.data,
    });
  } catch (error) {
    console.error({
      message: error.message,
      functionName: "getOperatorOrCircleData",
      fileName: "rechargeController",
      stack: error.stack,
      response: error.response ? error.response.data : null,
    });
    return res.internalServerError({
      message:
        error.response?.data?.message ||
        "Failed to retrieve operator or circle data.",
    });
  }
};

const getBrowserPlan = async (req, res) => {
  try {
    const { circle, op } = req.body;

    let validateRequest = validateGetBrowserPlan(req.body);

    if (!validateRequest.isValid) {
      return res.validationError({
        message: `Invalid values in parameters, ${validateRequest.message}`,
      });
    }

    const token = createJWTforSprintApi();
    const options = {
      method: "POST",
      url: `${RechargeBaseUrl}/recharge/hlrapi/browseplan`,
      headers: {
        accept: "application/json",
        Token: token,
        "Content-Type": "application/json",
        Authorisedkey: process.env.sprint_Authorisedkey,
      },
      data: { circle: circle, op: op },
    };

    const response = await axios.request(options);

    return res.success({
      success: true,
      message: "Browser plans retrieved successfully.",
      data: response.data,
    });
  } catch (error) {
    console.error({
      message: error.message,
      functionName: "getBrowserPlan",
      fileName: "rechargeController",
      stack: error.stack,
      response: error.response ? error.response.data : null,
    });
    return res.internalServerError({
      message:
        error.response?.data?.message || "Failed to retrieve browser plans.",
    });
  }
};

const getRechargeTransitionData = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await getRechargeTransitionDataIndb(id);

    if (result.status == 400) {
      return res.badRequest({ message: result.data });
    }
    if (result.status == 409) {
      return res.recordNotFound({ message: result.data });
    }
    return res.success({
      data: result.data,
      message: "get User Recharge Transtion Balance fetched successfully",
    });
  } catch (error) {
    console.error({
      message: error.message,
      functionName: "getRechargeTransitionData",
      fileName: "rechargeController.js",
      stack: error.stack,
      response: error.response ? error.response.data : null,
    });
    return res.internalServerError({
      message:
        error.response?.data?.message || "Failed to retrieve Recharge Transition .",
    });
  }
};




module.exports = {
  getoperatorName,
  postmobileRecharge,
  getOperatorOrCircleData,
  getBrowserPlan,
  postdthRecharge,
  getRechargeTransitionData
};
