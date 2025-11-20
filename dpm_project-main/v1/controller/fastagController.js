const { default: axios } = require("axios");
const {
  createJWTforSprintApi,
  generateReferenceId,
} = require("../services/common");
const { validateFastagData } = require("../validation/fastagVaidation");

const RechargeBaseUrl = process.env.sprint_baseUrl;
const getFastTagBillDetails = async (req, res) => {
  try {
    const { vehicleNumber, bankId } = req.body;
    // let validateRequest = validateGetBillDetails(req.body);

    // if (!validateRequest.isValid) {
    //   return res.validationError({
    //     message: `Invalid values in parameters, ${validateRequest.message}`,
    //   });
    // }

    const token = createJWTforSprintApi();
    const options = {
      method: "POST",
      url: `${RechargeBaseUrl}/fastag/Fastag/fetchConsumerDetails`,
      headers: {
        accept: "application/json",
        Token: token,
        "Content-Type": "application/json",
        Authorisedkey: process.env.sprint_Authorisedkey,
      },
      data: {
        operator: bankId,
        canumber: vehicleNumber,
      },
    };

    const response = await axios.request(options);
    return res.success({
      success: true,
      message: "Fastag Bill data retrieved successfully.",
      data: response.data,
    });
  } catch (error) {
    console.error({
      message: error.message,
      functionName: "getFastTagBillDetails",
      fileName: "fastagController.js",
      stack: error.stack,
      response: error.response ? error.response.data : null,
    });
    return res.internalServerError({
      message:
        error.response?.data?.message || "Failed to retrieve Fastag Data .",
    });
  }
};

const payFastagBill = async (req, res) => {
  try {
    // console.log(req.body);
    // Destructure the request body
    const {
      BillType,
      bankId, // operater
      vehicleNumber, // canumber
      amount,
      bill_fetch, // Ensure bill_fetch is directly extracted
    } = req.body;

    if (!bill_fetch) {
      return res.status(400).json({
        success: false,
        message: "Missing 'bill_fetch' object in the request body",
      });
    }
    const {
      billAmount,
      billnetamount,
      dueDate,
      maxBillAmount,
      userName,
      cellNumber,
    } = bill_fetch;

    let validateRequest = validateFastagData(req.body);
    if (!validateRequest.isValid) {
      return res.validationError({
        message: `Invalid values in parameters, ${validateRequest.message}`,
      });
    }

    // Generate reference ID and token
    const newReferenceId = generateReferenceId();
    const token = createJWTforSprintApi();

    // Prepare request options
    const options = {
      method: "POST",
      url: `${RechargeBaseUrl}/fastag/Fastag/recharge`,
      headers: {
        accept: "application/json",
        Token: token,
        "Content-Type": "application/json",
        Authorisedkey: process.env.sprint_Authorisedkey,
      },
      data: {
        operator: bankId,
        canumber: vehicleNumber,
        amount: amount,
        referenceid: newReferenceId,
        latitude: "99",
        longitude: 98,
        bill_fetch: {
          billAmount: billAmount,
          billnetamount: billnetamount,
          dueDate: dueDate,
          maxBillAmount: maxBillAmount,
          acceptPayment: true,
          acceptPartPay: true,
          cellNumber: cellNumber,
          userName: userName,
        },
      },
    };

    // Make the API request
    const response = await axios.request(options);
    return res.success({
      success: true,
      message: "Fastag data retrieved successfully.",
      data: response.data,
    });
  } catch (error) {
    console.error({
      message: error.message,
      functionName: "payFastagBill",
      fileName: "fastagController.js",
      stack: error.stack,
      response: error.response ? error.response.data : null,
    });
    return res.internalServerError({
      message:
        error.response?.data?.message || "Failed to retrieve operator name.",
    });
  }
};

module.exports = {
  payFastagBill,
  getFastTagBillDetails,
};
