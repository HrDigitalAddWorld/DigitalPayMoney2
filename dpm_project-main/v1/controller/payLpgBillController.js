const { default: axios } = require("axios");
const {
  generateReferenceId,
  createJWTforSprintApi,
} = require("../services/common");
const {
  validatepayLpgBill,
  validategetLpgBillDetails,
} = require("../validation/payBillsValidation");
const {
  getUserBalanceInDb,
  getBillTransitionDataIndb,
} = require("../services/getPaymentsServices");
const {
  BillDeatailsIndb,
  UpdateBillDeatailsIndb,
} = require("../services/billServices");

const RechargeBaseUrl = process.env.sprint_baseUrl;
const { emitEvent } = require("../socket/socketServer");

// lpg Api's

const getLpgBillDetails = async (req, res) => {
  try {
    const { operatorId, canumber, mode, ad1, ad2, ad3, ad4 } = req.body;

    let validateRequest = validategetLpgBillDetails(req.body);

    if (!validateRequest.isValid) {
      return res.validationError({
        message: `Invalid values in parameters, ${validateRequest.message}`,
      });
    }
    const token = createJWTforSprintApi();
    const options = {
      method: "POST",
      url: `${RechargeBaseUrl}/bill-payment/lpg/fetchbill`,
      headers: {
        accept: "application/json",
        Token: token,
        "Content-Type": "application/json",
        Authorisedkey: process.env.sprint_Authorisedkey,
      },
      data: {
        operator: operatorId,
        canumber: canumber,
        mode: mode,
        ad1: ad1,
        ad2: ad2,
        ad3: ad3,
        ad4: ad4,
      },
    };

    const response = await axios.request(options);
    return res.success({
      success: true,
      message: "Bill Operator name retrieved successfully.",
      data: response.data,
    });
  } catch (error) {
    console.error({
      message: error.message,
      functionName: "getLpgBillDetails",
      fileName: "payBillController",
      stack: error.stack,
      response: error.response ? error.response.data : null,
    });
    return res.internalServerError({
      message:
        error.response?.data?.message || "Failed to retrieve operator name.",
    });
  }
};

const payLpgBillResponse = async (req, res) => {
  try {
    const { BillType, canumber, operator, amount, ad1, ad2, ad3 } = req.body;
    const { id } = req._user;
    let validateRequest = validatepayLpgBill(req.body);
    if (!validateRequest.isValid) {
      return res.validationError({
        message: `Invalid values in parameters, ${validateRequest.message}`,
      });
    }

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

    const newReferenceId = generateReferenceId();
    const token = createJWTforSprintApi();
    const options = {
      method: "POST",
      url: `${RechargeBaseUrl}/bill-payment/lpg/paybill`,
      headers: {
        accept: "application/json",
        Token: token,
        "Content-Type": "application/json",
        Authorisedkey: process.env.sprint_Authorisedkey,
      },
      data: {
        operator: operator,
        canumber: canumber,
        amount: amount,
        referenceid: newReferenceId,
        latitude: 27.2232,
        longitude: 78.26535,
        ad1: ad1,
        ad2: ad2,
        ad3: ad3,
      },
    };

    const response = await axios.request(options);
    if (response?.data?.response_code == 1) {
      const data = {
        user_id: id,
        reference_id: response.data.operatorid,
        amount: amount,
        status: "completed",
        recharge_type: BillType,
        operatorid: canumber,
        operator: operator,
      };

      dbDataInsertId = await BillDeatailsIndb(data);
      if (dbDataInsertId.status == 400) {
        return res.badRequest({
          message: "Error found due to wallet balance deduction",
        });
      }
    }
    //  emitEvent("fetchWalletBalance", { message: "New message sent" });
    emitEvent("fetchWalletBalance", { message: "Wallet balance updated." });
    emitEvent("fetchTransHistory", { message: "Transaction history updated." });

    return res.success({
      success: true,
      message:
        response.data?.message || "Bill Operator name retrieved successfully.",
      data: response.data,
    });
  } catch (error) {
    console.error({
      message: error.message,
      functionName: "payLpgBillResponse",
      fileName: "payBillController",
      stack: error.stack,
      response: error.response ? error.response.data : null,
    });
    const status = "failed";
    if (dbDataInsertId !== null) {
      // Only update the database if a transaction was created
      await UpdateBillDeatailsIndb(status, dbDataInsertId);
    }

    return res.internalServerError({
      message:
        error.response?.data?.message || "Failed to retrieve operator name.",
    });
  }
};

const getLPGOperaterbill = async (req, res) => {
  try {
    const token = createJWTforSprintApi();
    const options = {
      method: "POST",
      url: `${RechargeBaseUrl}/bill-payment/lpg/getoperator`,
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
      message: "LPG Bill Operator name retrieved successfully.",
      data: response.data,
    });
  } catch (error) {
    console.error({
      message: error.message,
      functionName: "getLPGOperaterbill",
      fileName: "payBillController",
      stack: error.stack,
      response: error.response ? error.response.data : null,
    });
    return res.internalServerError({
      message:
        error.response?.data?.message || "Failed to retrieve operator name.",
    });
  }
};

const getBillTransitionData = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await getBillTransitionDataIndb(id);

    if (result.status == 400) {
      return res.badRequest({ message: result.data });
    }
    if (result.status == 409) {
      return res.recordNotFound({ message: result.data });
    }
    return res.success({
      data: result.data,
      message: "get User Transtion Balance fetched successfully",
    });
  } catch (error) {
    console.error({
      message: error.message,
      functionName: "getBillTransitionData",
      fileName: "payLpgBillController.js",
      stack: error.stack,
      response: error.response ? error.response.data : null,
    });
    return res.internalServerError({
      message:
        error.response?.data?.message || "Failed to retrieve Bill Transition .",
    });
  }
};





module.exports = {
  getLpgBillDetails,
  payLpgBillResponse,
  getLPGOperaterbill,
  getBillTransitionData,
};
