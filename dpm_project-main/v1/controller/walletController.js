const { getUserBalanceInDb } = require("../services/getPaymentsServices");
const {
  deductResultIndb,
  addAmountResultIndb,
  senderWalletTrnResultIndb,
  receiverWalletTrnResultIndb,
} = require("../services/walletService");
const { emitEvent } = require("../socket/socketServer");

const { validatetransferWtWMoney } = require("../validation/walletValidation");

// const transferWtWMoney = async (req, res) => {
//   try {
//     const { amount, mobileNumber } = req.body;
//     const sender_id = req._user.id;
//     console.log(sender_id , "sender")
//     req.body["amount"] = parseInt(amount);
//     req.body["mobileNumber"] = parseInt(mobileNumber);
//     let validateRequest = validatetransferWtWMoney(req.body);
//     if (!validateRequest.isValid) {
//       return res.validationError({
//         message: `Invalid values in parameters, ${validateRequest.message}`,
//       });
//     }

//     const transferMoneyData = {
//       amount: amount,
//       phone: mobileNumber,
//       sender_id: sender_id,
//     };

//     // Deduct amount from sender's wallet
//     const deductResult = await deductResultIndb(transferMoneyData);
//     if (deductResult.status === 400) {
//       return res.badRequest({ message: result.data });
//     }

//     // Add amount to receiver's wallet
//     const addAmountResult = await addAmountResultIndb(transferMoneyData);

//     if (addAmountResult.status === 400) {
//       return res.badRequest({ message: result.data });
//     }
//     // Log transaction for sender
//     const senderWalletTrnResult = await senderWalletTrnResultIndb(
//       transferMoneyData
//     );
//     if (senderWalletTrnResult.status === 400) {
//       return res.badRequest({ message: result.data });
//     }

//     // Log transaction for receiver
//     const receiverWalletTrnResult = await receiverWalletTrnResultIndb(
//       transferMoneyData
//     );
//     if (receiverWalletTrnResult.status === 400) {
//       return res.badRequest({ message: result.data });
//     }

//     return res.success({

//       message: `${amount} is transfer is succesfully . `,
//     });
//   } catch (error) {
//     return res.internalServerError({ message: error.message });
//   }
// };
const transferWtWMoney = async (req, res) => {
  try {
    const { amount, mobileNumber } = req.body;
    const sender_id = req._user.id;

    // Sanitize and validate inputs
    req.body["amount"] = parseInt(amount);
    req.body["mobileNumber"] = parseInt(mobileNumber);

    let validateRequest = validatetransferWtWMoney(req.body);
    if (!validateRequest.isValid) {
      return res.validationError({
        message: `Invalid values in parameters, ${validateRequest.message}`,
      });
    }

    const transferMoneyData = {
      amount: amount,
      phone: mobileNumber,
      sender_id: sender_id,
    };

    try {
      // Fetch user's wallet balance
      const getWalletBalance = await getUserBalanceInDb(sender_id);
      const userWalletBalance = getWalletBalance?.data[0]?.balance || 0;
      if (userWalletBalance < amount) {
        return res.badRequest({
          message: "Insufficient wallet balance . ",
        });
      }
    } catch (error) {
      console.error("Error fetch wallet amount from databbase:", error.message);
      return res.internalServerError({
        message: "Error processing fetch wallet amount ",
      });
    }

    // Deduct amount from sender's wallet
    try {
      const deductResult = await deductResultIndb(transferMoneyData);
      if (deductResult.status === 400) {
        return res.badRequest({ message: deductResult.data });
      }
    } catch (error) {
      console.error("Error deducting from sender's wallet:", error.message);
      return res.internalServerError({
        message: "Error processing sender's wallet deduction",
      });
    }

    // Add amount to receiver's wallet
    try {
      const addAmountResult = await addAmountResultIndb(transferMoneyData);

      if (addAmountResult.status === 400) {
        return res.badRequest({ message: addAmountResult.data });
      }
    } catch (error) {
      console.error("Error adding to receiver's wallet:", error.message);
      return res.internalServerError({
        message: "Error processing receiver's wallet addition",
      });
    }

    // Log transaction for sender
    try {
      const senderWalletTrnResult = await senderWalletTrnResultIndb(
        transferMoneyData
      );
      // console.log(senderWalletTrnResult, "senderWalletTrnResult");
      if (senderWalletTrnResult.status === 400) {
        return res.badRequest({ message: senderWalletTrnResult.data });
      }
    } catch (error) {
      console.error("Error logging sender's transaction:", error.message);
      return res.internalServerError({
        message: "Error logging sender's transaction",
      });
    }

    // Log transaction for receiver
    try {
      const receiverWalletTrnResult = await receiverWalletTrnResultIndb(
        transferMoneyData
      );
      if (receiverWalletTrnResult.status === 400) {
        return res.badRequest({ message: receiverWalletTrnResult.data });
      }
    } catch (error) {
      console.error("Error logging receiver's transaction:", error.message);
      return res.internalServerError({
        message: "Error logging receiver's transaction",
      });
    }

    //  emitEvent("fetchWalletBalance", { message: "New message sent" });
    emitEvent("fetchWalletBalance", { message: "Wallet balance updated." });
    emitEvent("fetchTransHistory", { message: "Transaction history updated." });

    return res.success({
      message: `${amount} transfer is successfully completed.`,
    });
  } catch (error) {
    // Catch any unexpected errors
    console.error("Unexpected error in transferWtWMoney:", error.message);
    return res.internalServerError({
      message: "Internal server error occurred",
    });
  }
};

module.exports = {
  transferWtWMoney,
};
