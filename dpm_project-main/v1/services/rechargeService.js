const {
  mobileDeatailsIndbQuery,
  updateMobileStatusQuery,
  getRechargeTransitionDataIndbQuery,
} = require("./dbQueries");
const { deductResultIndb } = require("./walletService");

const db = require("../../database/mysqlConnection").promise();



const mobileDeatailsIndb = async (transferData) => {
  try {
    if (transferData.status === "completed") {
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

    const [result] = await db.execute(mobileDeatailsIndbQuery, [
      transferData.user_id,
      transferData.amount,
      transferData.operatorid,
      transferData.MobNo,
      transferData.operator,
      transferData.reference_id,
      transferData.recharge_type,
      transferData.status,
    ]);

    if (result.affectedRows === 1) {
      return {
        status: 200,
        data: result?.insertId || null,
      };
    } else {
      return {
        status: 400,
        data: "User Recharge Data Insertion Failed",
      };
    }
  } catch (error) {
    console.log({
      message: error,
      FunctionName: "mobileDeatailsIndb",
      FileName: "rechargeService.js",
    });
    throw new Error(error.message);
  }
};

const updateMobileStatus = async (id, status) => {
  try {
    const [result] = await db.execute(updateMobileStatusQuery, [id, status]);

    if (result.affectedRows === 1) {
      return {
        status: 200,
        data: result,
      };
    } else {
      return {
        status: 400,
        data: "Update Mobile Data status changed Failed",
      };
    }
  } catch (error) {
    console.log({
      message: error,
      FunctionName: "updateMobileStatus",
      FileName: "rechargeService.js",
    });
    throw new Error(error.message);
  }
};



const getRechargeTransitionDataIndb = async (user_id) => {
  try {
    const [result] = await db.execute(getRechargeTransitionDataIndbQuery, [user_id]);
    if (result.length === 0) {
      return {
        status: 409,
        data: null,
      };
    } else {
      return {
        status: 200,
        data: result,
      };
    }
  } catch (error) {
    throw new Error(error.message);
  }
};










module.exports = {
  mobileDeatailsIndb,
  updateMobileStatus,
  getRechargeTransitionDataIndb
};
