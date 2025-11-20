const {
  BillDeatailsIndbQuery,
  UpdateBillDeatailsIndbQuery,
} = require("./dbQueries");
const { deductResultIndb } = require("./walletService");

const db = require("../../database/mysqlConnection").promise();

// const updateWalletBalanceInDb = async(paymentAmount)=>{
// const result = db.execute(updateWalletBalanceQuery , [paymentAmount])
// }

const BillDeatailsIndb = async (transferData) => {
  try {
    if (transferData.status == 'completed' ) {
      // Deduct amount from sender's wallet
      try {
        const deductResult = await deductResultIndb(transferData);
        if (deductResult.status === 400) {
          return res.badRequest({ message: deductResult.data });
        }
      } catch (error) {
        console.error("Error deducting from sender's wallet:", error.message);
        return res.internalServerError({
          message: "Error processing sender's wallet deduction",
        });
      }
    }

    const [result] = await db.execute(BillDeatailsIndbQuery, [
      transferData.user_id,
      transferData.reference_id,
      transferData.amount,
      transferData?.dueDate || new Date().toISOString(),
      transferData.status,
      transferData.recharge_type,
      transferData.operatorid,
      transferData.operator,
    ]);

    if (result.affectedRows === 1) {
      return result?.insertId || null;
    } else {
      return {
        status: 400,
        data: "Bill details Insertion Failed in db ",
      };
    }
  } catch (error) {
    console.log({
      message: error,
      FunctionName: "BillDeatailsIndb",
      FileName: "billServices.js",
    });
    throw new Error(error.message);
  }
};

const UpdateBillDeatailsIndb = async (transferData) => {
  try {
    const [result] = await db.execute(UpdateBillDeatailsIndbQuery, [
      transferData.status,
      transferData.id,
    ]);
    if (result.affectedRows === 1) {
      return result;
    } else {
      return {
        status: 400,
        data: "User Bill Updated Failed",
      };
    }
  } catch (error) {
    console.log({
      message: error,
      FunctionName: "UpdateBillDeatailsIndb",
      FileName: "billServices.js",
    });
    throw new Error(error.message);
  }
};

module.exports = {
  BillDeatailsIndb,
  UpdateBillDeatailsIndb,
};
