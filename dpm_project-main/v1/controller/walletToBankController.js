const axios = require("axios");
const { validatewalletToBankTrns } = require("../validation/walletValidation");
const { deductResultIndb } = require("../services/walletService");
const { getUserBalanceInDb } = require("../services/getPaymentsServices");
const { emitEvent } = require("../socket/socketServer");
const {
  saveTransactionToDb,
  updateTransactionStatusInDb,
} = require("../services/walletToBankService");

// Load credentials from environment variables
const {
  transaction_accountId,
  transaction_key_id,
  transaction_key_secret,
  transaction_baseurl,
} = process.env;

const getRazorpayAuthorizationHeader = () => {
  const authString = `${transaction_key_id}:${transaction_key_secret}`;
  return "Basic " + Buffer.from(authString).toString("base64");
};

const handleError = (error, defaultMessage) => {
  if (error.response && error.response.data && error.response.data.error) {
    return error.response.data.error.description;
  }
  return defaultMessage || error.message;
};

// Function to create a contact ID
const createContactId = async (name, email, mobile, type) => {
  try {
    const response = await axios.post(
      `${transaction_baseurl}/contacts`,
      {
        name,
        email,
        contact: mobile,
        type,
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: getRazorpayAuthorizationHeader(),
        },
      }
    );
    return response.data;
  } catch (error) {
    const errorMessage = handleError(error, "Error creating contact ID.");
    throw new Error(errorMessage);
  }
};

// Function to create a fund ID for bank account
const createFundId = async (contactId, name, ifsc, account_number) => {
  try {
    const response = await axios.post(
      `${transaction_baseurl}/fund_accounts`,
      {
        contact_id: contactId,
        account_type: "bank_account",
        bank_account: {
          name,
          ifsc,
          account_number,
        },
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: getRazorpayAuthorizationHeader(),
        },
      }
    );
    return response.data;
  } catch (error) {
    const errorMessage = handleError(error, "Error creating fund ID.");
    throw new Error(errorMessage);
  }
};

// Function to perform the payout (wallet to bank transfer)
const payout = async (fundId, amount, purpose, userWalletBalance) => {
  const amountInPaise = parseInt(amount) * 100; // Convert INR to Paise (100 paise = 1 INR)

  if (userWalletBalance < amountInPaise) {
    throw new Error("Insufficient balance");
  }

  try {
    const response = await axios.post(
      `${transaction_baseurl}/payouts`,
      {
        account_number: transaction_accountId,
        fund_account_id: fundId,
        amount: amountInPaise,
        currency: process.env.transaction_currency,
        mode: process.env.transaction_mode,
        purpose,
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: getRazorpayAuthorizationHeader(),
        },
      }
    );
    return response.data;
  } catch (error) {
    const errorMessage = handleError(error, "Error during payout.");
    throw new Error(errorMessage);
  }
};

const walletToBankTrns = async (req, res) => {
  const { userId, amount, ifsc, accountNumber, accountHolder, reference } =
    req.body;
  const { id, name, email, phone } = req._user || {};

  // Validate request body
  // const validateRequest = validatewalletToBankTrns(req.body);
  // if (!validateRequest.isValid) {
  //   return res.badRequest({
  //     message: `Invalid values in parameters: ${validateRequest.message}`,
  //   });
  // }
let transactionId ;
  try {
    // Fetch user's wallet balance
    const getWalletBalance = await getUserBalanceInDb(userId);
    const userWalletBalance = getWalletBalance?.data[0]?.balance || 0;

    if (!userWalletBalance || userWalletBalance < amount) {
      return res.badRequest({
        message: "Insufficient wallet balance or invalid user ID.",
      });
    }
 

      transactionId = await saveTransactionToDb(
      userId,
      amount,
      "pending",
      reference
    );
 
    const contactId = await createContactId(name, email, phone, "customer");
    // console.log("Contact ID Created:", contactId);

    // Create fund ID
    const fundId = await createFundId(
      contactId.id,
      accountHolder,
      ifsc,
      accountNumber
    );
    // console.log("Fund ID Created:", fundId);

    // Perform payout
    const payoutResponse = await payout(
      fundId.id,
      amount,
      "payout",
      userWalletBalance
    );

    // Update transaction status to 'completed'
     await updateTransactionStatusInDb({
      transactionId  : transactionId,
      status :  "completed" ,
       payoutId: payoutResponse.id,
       ContactId: contactId.id  ,
       fundId  : fundId.id });

    // console.log("Payout Successful:", payoutResponse);
    // Deduct amount from wallet
    const deductResult = await deductResultIndb({
      amount:amount,
      sender_id: id,
    });


    if (deductResult.status !== 200) {
      return res.internalServerError({
        message: "Error while updating wallet balance.",
      });
    }

    // Emit wallet balance update event
    emitEvent("fetchWalletBalance", { message: "Wallet balance updated." });

    return res.success({
      message: "Transfer successful.",
      transactionId: payoutResponse.id,
      ContactId: contactId.id,
      accountHolder,
      status: payoutResponse.status,
      amount,
      reference,
    });
  } catch (error) {
    console.error("Error in walletToBankTrns:", error);
    // Update transaction status to 'failed' in case of an error
    if (transactionId) {
      await updateTransactionStatusInDb(transactionId, "failed");
    }
    return res.internalServerError({
      message: "An error occurred during the transfer process.",
      error: error.message,
    });
  }
};

module.exports = {
  walletToBankTrns,
};
