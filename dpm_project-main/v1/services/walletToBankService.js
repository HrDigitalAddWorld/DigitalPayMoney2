const db = require("../../database/mysqlConnection").promise();
const {
  saveTransactionToDbQuery,
  updateTransactionStatusInDbQuery,
} = require("./dbQueries");

const saveTransactionToDb = async (userId, amount, status, reference) => {
  try {
    const transaction_id = `WTB-${Date.now()}`; // Unique transaction ID
    // Deduct amount from sender's wallet
    const [result] = await db.execute(saveTransactionToDbQuery, [
      userId,
      amount,
      status,
      transaction_id,
      "debit",
      reference,
    ]);
    if (result.affectedRows === 0) {
      return {
        status: 400,
        data: "Insufficient funds or invalid sender ID.",
      };
    }

    if (result.affectedRows === 1) {
      return result?.insertId;
    }

    return {
      status: 400,
      data: "Failed to deduct money from the user wallet. Please try again.",
    };
  } catch (error) {
    console.error({
      message: error.message,
      function: "deductResultIndb",
      file: "walletServices",
    });
    throw new Error(`Error in deductResultIndb: ${error.message}`);
  }
};

const updateTransactionStatusInDb = async (transactionData) => {
  try {
    // Deduct amount from sender's wallet
    const [result] = await db.execute(updateTransactionStatusInDbQuery, [
      transactionData.status,
      transactionData.payoutId,
      transactionData.ContactId,
      transactionData.fundId,
      transactionData.transactionId,
    ]);

    if (result.affectedRows === 0) {
      return {
        status: 400,
        data: "Error found in update transition status .",
      };
    }

    if (result.affectedRows === 1) {
      return {
        status: 200,
        data: {
          message: "transition status updated successfully.",
          result,
        },
      };
    }

    return {
      status: 400,
      data: "Failed to update money  transition status . Please try again.",
    };
  } catch (error) {
    console.error({
      message: error.message,
      function: "updateTransactionStatusInDb",
      file: "walletToBankservices",
    });
    throw new Error(`Error in deductResultIndb: ${error.message}`);
  }
};

module.exports = {
  updateTransactionStatusInDb,
  saveTransactionToDb,
};
