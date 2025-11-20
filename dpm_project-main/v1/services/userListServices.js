const db = require("../../database/mysqlConnection").promise();
const { hashPassword } = require("./common");
const { getAllUserListQuery,   changePasswordUserQuery, getTotalCountQuery, getActiveUserQuery, getLatesthistoryListQuery, getMerchantUserListQuery } = require("./dbQueries");



const getAllUserListInDb = async () => {
    try {
      const [result] = await db.execute(getAllUserListQuery);
      if (result.length === 0) {
        return {
          status: 409,
          data: "No data found",
        };
      }
      return {
        status: 200,
        data: result,
      };
    } catch (error) {
      throw new Error(error.message);
    }
  };



  const changePasswordUserInDb = async (userData) => {
    try {


      const hashedPassword = await hashPassword(userData?.newPassword); // Make sure hashPassword is implemented properly

      const [result] = await db.execute(changePasswordUserQuery , [hashedPassword , userData.userId]);
      
      if (result.affectedRows === 1) {
        return {
          status: 200,
          data: result,
        };
      } else {
        return {
          status: 400,
          data: "Update User Password changed Failed",
        };
      }
    } catch (error) {
      console.log({
        message: error,
        FunctionName: "changePasswordUserInDb",
        FileName: "userListServices.js",
      });
      throw new Error(error.message);
    }
  };



  const getTotalCountInDb = async () => {
    try {
      const [result] = await db.execute(getTotalCountQuery);
      if (result.length === 0) {
        return {
          status: 409,
          data: "No data found",
        };
      }
      return {
        status: 200,
        data: result,
      };
    } catch (error) {
      throw new Error(error.message);
    }
  };





  const getActiveUserInDb = async () => {
    try {
      const [result] = await db.execute(getActiveUserQuery);
      if (result.length === 0) {
        return {
          status: 409,
          data: "No data found",
        };
      }
      return {
        status: 200,
        data: result,
      };
    } catch (error) {
      throw new Error(error.message);
    }
  };

  const getLatesthistoryListInDb = async () => {
    try {
      const [result] = await db.execute(getLatesthistoryListQuery);
      if (result.length === 0) {
        return {
          status: 409,
          data: "No data found",
        };
      }
      return {
        status: 200,
        data: result,
      };
    } catch (error) {
      throw new Error(error.message);
    }
  };
  
  const getMerchantUserListInDb = async (intId) => {
    try {
      const [result] = await db.execute(getMerchantUserListQuery , [intId]);
      if (result.length === 0) {
        return {
          status: 409,
          data: "No data found",
        };
      }
      return {
        status: 200,
        data: result,
      };
    } catch (error) {
      throw new Error(error.message);
    }
  };
module.exports = {
    getAllUserListInDb ,
    changePasswordUserInDb  ,
    getTotalCountInDb ,
    getActiveUserInDb ,
    getLatesthistoryListInDb ,
    getMerchantUserListInDb
  };