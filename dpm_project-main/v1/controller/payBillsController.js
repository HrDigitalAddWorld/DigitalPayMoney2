const { default: axios } = require("axios");
const {
  createJWTforSprintApi,
  generateReferenceId,
} = require("../services/common");
const {
  validateGetBillDetails,
  validatepayElectricityBill,
  validategetLicBillDetails,
  validatepayLicBillResponse,
} = require("../validation/payBillsValidation");
const { getUserBalanceInDb } = require("../services/getPaymentsServices");
const {
  BillDeatailsIndb,
  UpdateBillDeatailsIndb,
} = require("../services/billServices");
const { emitEvent } = require("../socket/socketServer");

const RechargeBaseUrl = process.env.sprint_baseUrl;

// API Endpoints
const getBillOperatorName = async (req, res) => {
  try {
    const token = createJWTforSprintApi();
    const options = {
      method: "POST",
      url: `${RechargeBaseUrl}/bill-payment/bill/getoperator`,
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
      message: "Bill Operator name retrieved successfully.",
      data: response.data,
    });
  } catch (error) {
    console.error({
      message: error.message,
      functionName: "getBillOperatorName",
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

const getBillDetails = async (req, res) => {
  try {
    const { operatorId, canumber, mode, ad1 } = req.body;

    let validateRequest = validateGetBillDetails(req.body);

    if (!validateRequest.isValid) {
      return res.validationError({
        message: `Invalid values in parameters, ${validateRequest.message}`,
      });
    }

    const token = createJWTforSprintApi();
    const options = {
      method: "POST",
      url: `${RechargeBaseUrl}/bill-payment/bill/fetchbill`,
      headers: {
        accept: "application/json",
        Token: token,
        "Content-Type": "application/json",
        Authorisedkey: process.env.sprint_Authorisedkey,
      },
      data: { operator: operatorId, canumber: canumber, mode: mode, ad1: ad1 },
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
      functionName: "getBillDetails",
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

const payBillResponse = async (req, res) => {
  let dbDataInsertId = null; // Initialize with a default value
  try {
    const {
      BillType,
      operator,
      canumber,
      amount,
      referenceid,
      latitude,
      longitude,
      mode,
      bill_fetch: {
        billAmount,
        billnetamount,
        billdate,
        dueDate,
        cellNumber,
        userName,
      } = {}, // Provide a default empty object to avoid errors if `bill_fetch` is undefined
    } = req.body;
    const { id } = req._user;
    let validateRequest = validatepayElectricityBill(req.body);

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
      url: `${RechargeBaseUrl}/bill-payment/bill/paybill`,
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
        latitude: latitude,
        longitude: longitude,
        mode: mode,
        bill_fetch: {
          billAmount: billAmount,
          billnetamount: billnetamount,
          billdate: billdate,
          dueDate: dueDate,
          acceptPayment: true,
          acceptPartPay: false,
          cellNumber: cellNumber,
          userName: userName,
        },
      },
    };

    const response = await axios.request(options);
    if (response?.data?.response_code == 1) {
      const data = {
        user_id: id,
        reference_id: response.data.refid,
        amount: amount,
        dueDate: dueDate,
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

    emitEvent("fetchWalletBalance", { message: "Wallet balance updated." });
    emitEvent("fetchTransHistory", { message: "Transaction history updated." });

    return res.success({
      success: true,
      message: "Bill paid successfully.",
      data: response.data,
    });
  } catch (error) {
    console.error({
      message: error.message,
      functionName: "payElectricityBill",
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
      message: error.response?.data?.message || "Failed to pay the bill.",
    });
  }
};

//lic api's
const getLicBillDetails = async (req, res) => {
  try {
    const { canumber, mode, ad1, ad2 } = req.body;
    let validateRequest = validategetLicBillDetails(req.body);

    if (!validateRequest.isValid) {
      return res.validationError({
        message: `Invalid values in parameters, ${validateRequest.message}`,
      });
    }

    const token = createJWTforSprintApi();
    const options = {
      method: "POST",
      url: `${RechargeBaseUrl}/bill-payment/bill/fetchlicbill`,
      headers: {
        accept: "application/json",
        Token: token,
        "Content-Type": "application/json",
        Authorisedkey: process.env.sprint_Authorisedkey,
      },
      data: {
        canumber: canumber,
        ad1: ad1,
        ad2: ad2,
        mode: mode,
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
      functionName: "getLicBillDetails",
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

const payLicBillResponse = async (req, res) => {
  let dbDataInsertId = null;
  try {
    // Destructure the request body
    const {
      BillType,
      operator,
      canumber,
      mode,
      amount,
      ad1,
      ad2,
      latitude,
      longitude,
      bill_fetch, // Ensure bill_fetch is directly extracted
    } = req.body;
    if (!bill_fetch) {
      return res.status(400).json({
        success: false,
        message: "Missing 'bill_fetch' object in the request body",
      });
    }
    const { billNumber, billAmount, billnetamount, billdate, dueFrom, dueTo ,cellNumber} =
      bill_fetch;
    const { id } = req._user;

    console.log(req.body)
    let validateRequest = validatepayLicBillResponse(req.body);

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

    // Generate reference ID and token
    const newReferenceId = generateReferenceId();
    const token = createJWTforSprintApi();

    // Prepare request options
    const options = {
      method: "POST",
      url: `${RechargeBaseUrl}/bill-payment/bill/paylicbill`,
      headers: {
        accept: "application/json",
        Token: token,
        "Content-Type": "application/json",
        Authorisedkey: process.env.sprint_Authorisedkey,
      },
      data: {
        canumber,
        mode,
        amount,
        ad1,
        ad2,
        latitude,
        longitude,
        referenceid: newReferenceId,
        bill_fetch: {
          billNumber,
          billAmount,
          billnetamount,
          billdate,
          acceptPayment: true,
          acceptPartPay: false,
          cellNumber: cellNumber ,
          dueFrom,
          dueTo,
          validationId:
            req.body.bill_fetch.validationId || "HGA8V00A110382264047",
          billId: req.body.bill_fetch.billId || "HGA8V00A110382264047B",
        },
      },
    };

    // Make the API request
    const response = await axios.request(options);
    if (response?.data?.response_code == 1) {
      const data = {
        user_id: id,
        reference_id: response.data.refid,
        amount: amount,
        dueDate: dueTo,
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

    emitEvent("fetchWalletBalance", { message: "Wallet balance updated." });
    emitEvent("fetchTransHistory", { message: "Transaction history updated." });

    return res.success({
      success: true,
      message: " successfully pay your Lic Bill.",
      data: response.data,
    });
  } catch (error) {
    console.error({
      message: error.message,
      functionName: "payLicBillResponse",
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
      message: error.response?.data?.message || "Failed to Pay Lic Bill.",
    });
  }
};

// fastag api's

module.exports = {
  getBillOperatorName,
  getBillDetails,
  payBillResponse,
  getLicBillDetails,
  payLicBillResponse,
};
