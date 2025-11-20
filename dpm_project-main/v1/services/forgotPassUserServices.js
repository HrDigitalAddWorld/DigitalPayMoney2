const { hashPassword } = require("./common");
const { forgotchangePasswordUserQuery } = require("./dbQueries");

const db = require("../../database/mysqlConnection").promise();

const forgotchangePasswordUserInDb = async (userData) => {
    try {
      // Hash the new password
      const hashedPassword = await hashPassword(userData.newPassword);
  
      // Update the password in the database
      const [result] = await db.execute(forgotchangePasswordUserQuery, [
        hashedPassword,
        userData.email,
      ]);
  
      if (result.affectedRows === 1) {
        return {
          status: 200,
          data: "Password updated successfully",
        };
      } else {
        return {
          status: 400,
          data: "Failed to update the password. User may not exist.",
        };
      }
    } catch (error) {
      console.error({
        message: error.message,
        function: "forgotchangePasswordUserInDb",
        file: "authService.js",
      });
      throw new Error("Database error while updating password");
    }
  };

  module.exports = {
    forgotchangePasswordUserInDb
   
  };