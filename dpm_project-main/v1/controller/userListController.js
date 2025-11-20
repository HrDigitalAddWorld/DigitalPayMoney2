const {
  getAllUserListInDb,
  changePasswordUserInDb,
  getTotalCountInDb,
  getActiveUserInDb,
  getLatesthistoryListInDb,
  getMerchantUserListInDb,
} = require("../services/userListServices");
const {
  validatechangePasswordUser,
} = require("../validation/adminHandlerValidation");
const { validateMerchantUsersList } = require("../validation/merchantValidation");




const getAllUserList = async (req , res) => {
  try {
    const result = await getAllUserListInDb();
    if (result.status == 400) {
      return res.badRequest({ message: result.data });
    }
    if (result.status == 409) {
      return res.recordNotFound({ message: result.data });
    }
    return res.success({
      data: result.data,
      message: "get User Wallet Balance fetched successfully",
    });
  } catch (error) {
    return res.internalServerError({ message: error.message });
  }
};



const changePasswordUser = async (req, res) => {
  try {
    let validateRequest = validatechangePasswordUser(req.body);

    if (!validateRequest.isValid) {
      return res.validationError({
        message: `Invalid values in parameters, ${validateRequest.message}`,
      });
    }
    const result = await changePasswordUserInDb(req.body);
    if (result.status == 400) {
      return res.badRequest({ message: result.data });
    }
    if (result.status == 409) {
      return res.recordNotFound({ message: result.data });
    }
    return res.success({
      data: result.data,
      message: "User Password Changed successfully",
    });
  } catch (error) {
    return res.internalServerError({ message: error.message });
  }
};




const getTotalCount = async (req, res) => {
  try {
    const result = await getTotalCountInDb();
    if (result.status == 400) {
      return res.badRequest({ message: result.data });
    }
    if (result.status == 409) {
      return res.recordNotFound({ message: result.data });
    }
    return res.success({
      data: result.data,
      message: "get User Wallet Balance fetched successfully",
    });
  } catch (error) {
    return res.internalServerError({ message: error.message });
  }
};






const getActiveUser = async (req, res) => {
  try {
    const result = await getActiveUserInDb();
    if (result.status == 400) {
      return res.badRequest({ message: result.data });
    }
    if (result.status == 409) {
      return res.recordNotFound({ message: result.data });
    }
    return res.success({
      data: result.data,
      message: "get User Wallet Balance fetched successfully",
    });
  } catch (error) {
    return res.internalServerError({ message: error.message });
  }
};



const getLatesthistoryList = async (req , res) => {
  try {
    const result = await getLatesthistoryListInDb();
    if (result.status == 400) {
      return res.badRequest({ message: result.data });
    }
    if (result.status == 409) {
      return res.recordNotFound({ message: result.data });
    }
    return res.success({
      data: result.data,
      message: "get User Wallet Balance fetched successfully",
    });
  } catch (error) {
    return res.internalServerError({ message: error.message });
  }
};

const getMerchantUserList = async (req , res) => {
  try {
      // Parse `id` from request params
      const intId = parseInt(req.params.id, 10); // Explicitly define base 10 for the integer
    
      // Validate `intId` in params using Joi
      let validateRequest = validateMerchantUsersList({ intId });
      if (!validateRequest.isValid) {
        return res.validationError({
          message: `Invalid values in parameters, ${validateRequest.message}`,
        });
      }
    
    const result = await getMerchantUserListInDb(intId);
    if (result.status == 400) {
      return res.badRequest({ message: result.data });
    }
    if (result.status == 409) {
      return res.recordNotFound({ message: result.data });
    }
    return res.success({
      data: result.data,
      message: "get User List fetched successfully",
    });
  } catch (error) {
    return res.internalServerError({ message: error.message });
  }
}




module.exports = {
  getAllUserList,
  changePasswordUser,
  getTotalCount,
  getActiveUser,
  getLatesthistoryList , 
  getMerchantUserList
};
