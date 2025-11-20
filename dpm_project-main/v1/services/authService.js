// v1/services/authService.js
const common = require("./common");
const { isPasswordMatch, generateToken } = require("./common");
const {
  serchUserByEmailQuery,
  addServiceIndbQuery,
  addMerchantIndbQuery,
  serchMerchantByEmailQuery,
  serchAdminByEmailQuery,
  addAdminIndbQuery,
  getUserDetailsQuery,
  getAdminByEmailQuery,
  getReferralsQuery,
  updateUserRoleQuery,
  getUserByReferralCodeQuery,
  addReferralDetalsQuery,
} = require("./dbQueries");
const db = require("../../database/mysqlConnection").promise();

/**
 * Utility: safe param - converts undefined -> null
 */
const safe = (v) => (v === undefined ? null : v);

const getUserDetails = async (emailORphone, password) => {
  try {
    const emailOrPhoneSafe = safe(emailORphone);
    const [user] = await db.execute(getUserDetailsQuery, [
      emailOrPhoneSafe,
      emailOrPhoneSafe,
    ]);

    const dataLength = user.length;
    if (dataLength > 1) {
      return {
        status: 400,
        data: "Multiple User Found",
      };
    }

    if (!user || dataLength === 0) {
      return {
        status: 400,
        data: "User not exists",
      };
    }

    const userData = user[0];

    if (password) {
      const userPassword = userData.password;
      let isPasswordMatched = await isPasswordMatch(password, userPassword);

      if (!isPasswordMatched) {
        return {
          status: 400,
          data: "Incorrect Password",
        };
      }
    }

    const token = await generateToken(userData, process.env.JWT_SECRET);
    return { data: { token } };
  } catch (error) {
    console.error("getUserDetails error:", error);
    throw new Error(error.message || "Database error");
  }
};

/**
 * searchUser - safely checks by email OR phone.
 * Accepts object with possible keys:
 *   { email, phone, parsedPhone }
 */
const searchUser = async (userData = {}) => {
  try {
    // Accept phone OR parsedPhone, whichever is provided
    const email = userData?.email ?? null;
    const phone = userData?.phone ?? userData?.parsedPhone ?? null;

    // debug:
    // console.log("searchUser called with:", { email, phone });

    const [result] = await db.execute(serchUserByEmailQuery, [safe(email), safe(phone)]);

    if (result && result.length > 0) {
      return {
        status: 200,
        data: result[0],
      };
    } else {
      return {
        status: 400,
        data: "No existing user found.",
      };
    }
  } catch (error) {
    console.error("Error while checking if user exists in searchUser:", error);
    throw new Error("Database error");
  }
};

const addUserIndb = async (userData = {}) => {
  try {
    // Normalize values and avoid undefined
    const name = userData.name ?? null;
    const email = userData.email ?? null;
    const password = userData.password ?? null;
    const phone = userData.phone ?? userData.parsedPhone ?? null;
    const dob = userData.dob ?? null;
    const role = userData.role ?? null;
    const address = userData.address ?? null;
    const kyc_verified = userData.kyc_verified === true || userData.kyc_verified === "true" ? 1 : 0;
    // Referral code can be present with multiple keys depending on controller code
    const referralCode = userData.referral_code ?? userData.referal_code ?? userData.generateReferCode ?? null;
    const status = userData.status ?? 1;

    const [result] = await db.execute(addServiceIndbQuery, [
      safe(name),
      safe(email),
      safe(password),
      safe(phone),
      safe(dob),
      safe(role),
      safe(address),
      safe(kyc_verified),
      safe(referralCode),
      safe(status),
    ]);

    let token = null;
    if (result?.insertId) {
      userData["id"] = result.insertId;
      token = await common.generateToken(userData, process.env.JWT_SECRET);
    }

    if (result.affectedRows > 0) {
      return {
        status: 200,
        data: {
          message: "User added successfully.",
          insertId: result.insertId,
          token,
        },
      };
    }

    return {
      status: 400,
      data: "Failed to insert user.",
    };
  } catch (error) {
    console.error("addUserIndb error:", error);
    throw new Error("Database error");
  }
};

const searchMerchant = async (merchantData = {}) => {
  try {
    const email = merchantData.email ?? null;
    const phone = merchantData.phone ?? merchantData.parsedPhone ?? null;

    const [result] = await db.execute(serchMerchantByEmailQuery, [safe(email), safe(phone)]);

    if (result && result.length > 0) {
      return { status: 200, data: result[0] };
    }
    return { status: 400, data: "No existing user found." };
  } catch (error) {
    console.error("searchMerchant error:", error);
    throw new Error("Database error");
  }
};

const addMerchantIndb = async (userData = {}) => {
  try {
    const name = userData.name ?? null;
    const email = userData.email ?? null;
    const password = userData.password ?? null;
    const phone = userData.phone ?? userData.parsedPhone ?? null;
    const dob = userData.dob ?? null;
    const address = userData.address ?? null;
    const business_name = userData.business_name ?? null;
    const business_type = userData.business_type ?? null;
    const gst_number = userData.gst_number ?? null;
    const business_address = userData.business_address ?? null;
    const business_phone = userData.business_phone ?? null;
    const kyc_document = userData.kyc_document ?? null;
    const bank_account_number = userData.bank_account_number ?? null;
    const bank_ifsc = userData.bank_ifsc ?? null;
    const pan_number = userData.pan_number ?? null;
    const role = userData.role ?? "merchant";
    const operating_hours = userData.operating_hours ?? null;
    const status = userData.status ?? 1;

    const [result] = await db.execute(addMerchantIndbQuery, [
      safe(name),
      safe(email),
      safe(password),
      safe(phone),
      safe(dob),
      safe(address),
      safe(business_name),
      safe(business_type),
      safe(gst_number),
      safe(business_address),
      safe(business_phone),
      safe(kyc_document),
      safe(bank_account_number),
      safe(bank_ifsc),
      safe(pan_number),
      safe(role),
      safe(operating_hours),
      safe(status),
    ]);

    if (result.affectedRows > 0) {
      return { status: 200, data: { message: "User added successfully.", insertId: result.insertId } };
    }

    return { status: 400, data: "Failed to insert user." };
  } catch (error) {
    console.error("addMerchantIndb error:", error);
    throw new Error("Database error");
  }
};

const searchAdmin = async (adminData = {}) => {
  try {
    const email = adminData.email ?? null;
    // controller used phoneNumber sometimes — accept both
    const phone = adminData.phone ?? adminData.phoneNumber ?? adminData.phone_number ?? null;

    const [result] = await db.execute(serchAdminByEmailQuery, [safe(email), safe(phone)]);

    if (result && result.length > 0) {
      return { status: 200, data: result[0] };
    }
    return { status: 400, data: "No existing user found." };
  } catch (error) {
    console.error("searchAdmin error:", error);
    throw new Error("Database error");
  }
};

const LoginAdminInDb = async (adminData) => {
  try {
    const { emailORphone, password } = adminData;
    const safeVal = safe(emailORphone);

    const [result] = await db.execute(getAdminByEmailQuery, [safeVal, safeVal]);

    const dataLength = result.length;
    if (dataLength > 1) {
      return { status: 400, data: "Multiple User Found" };
    }

    if (!result || dataLength === 0) {
      return { status: 400, data: "Admin not exists" };
    }

    const userData = result[0];

    if (password) {
      const userPassword = userData.password;
      let isPasswordMatched = await isPasswordMatch(password, userPassword);
      if (!isPasswordMatched) {
        return { status: 400, data: "Incorrect Password" };
      }
    }

    const token = await generateToken(userData, process.env.JWT_SECRET);
    return { data: { token } };
  } catch (error) {
    console.error("LoginAdminInDb error:", error);
    throw new Error("Database error");
  }
};

const addAdminToDb = async (userData = {}) => {
  try {
    const dob = userData.dob ?? null;

    const cleanData = {
      fullName: userData.full_name ?? null,
      username: userData.username ?? null,
      email: userData.email ?? null,
      password: userData.password ?? null,
      phoneNumber: userData.phone_number ?? userData.phoneNumber ?? null,
      dob,
      address: userData.address ?? null,
      companyName: userData.company_name ?? null,
      verificationCode: userData.verification_code ?? null,
      role: userData.role ?? "admin",
      termsAccepted: userData.terms_accepted ? 1 : 0,
    };

    const [result] = await db.execute(addAdminIndbQuery, [
      safe(cleanData.fullName),
      safe(cleanData.username),
      safe(cleanData.email),
      safe(cleanData.password),
      safe(cleanData.phoneNumber),
      safe(cleanData.dob),
      safe(cleanData.address),
      safe(cleanData.companyName),
      safe(cleanData.verificationCode),
      safe(cleanData.role),
      safe(cleanData.termsAccepted),
      1,
    ]);

    if (result.affectedRows > 0) {
      return { status: 200, data: { message: "Admin added successfully.", insertId: result.insertId } };
    }
    return { status: 400, data: "Failed to insert admin." };
  } catch (error) {
    console.error("addAdminToDb error:", error);
    throw new Error("Database error");
  }
};

const getReferralsIndb = async (referralUserDetails = []) => {
  try {
    const userId = referralUserDetails?.[0]?.id ?? null;
    const [result] = await db.execute(getReferralsQuery, [safe(userId)]);
    if (!result || result.length === 0) {
      return { status: 409, data: "No referrals found" };
    }
    return { status: 200, data: result };
  } catch (error) {
    console.error("getReferralsIndb error:", error);
    throw new Error(error.message || "Database error");
  }
};

const updateUserRole = async (userId, role) => {
  try {
    const [result] = await db.execute(updateUserRoleQuery, [safe(role), safe(userId)]);
    if (result.affectedRows === 0) {
      return { status: 400, data: "User role update failed. User not found." };
    }
    return { status: 200, data: `User role updated to ${role}` };
  } catch (error) {
    console.error("updateUserRole error:", error);
    throw new Error(error.message || "Database error");
  }
};

const getUserByReferralCode = async (refrel_code) => {
  try {
    const [result] = await db.execute(getUserByReferralCodeQuery, [safe(refrel_code)]);
    if (!result || result.length === 0) {
      return { status: 409, data: "No referrals found" };
    }
    const dataLength = result.length;
    if (dataLength > 1) {
      return { status: 400, data: "Multiple Refer Code Found" };
    }
    return { status: 200, data: result };
  } catch (error) {
    console.error("getUserByReferralCode error:", error);
    throw new Error(error.message || "Database error");
  }
};

const addReferralDeatils = async (user_id, referralUserDetails = []) => {
  try {
    // referralUserDetails[0] might contain different key names for the code
    const referredById = referralUserDetails?.[0]?.id ?? null;
    const referredByCode =
      referralUserDetails?.[0]?.referal_code ??
      referralUserDetails?.[0]?.referral_code ??
      referralUserDetails?.[0]?.refer_code ??
      null;

    const [result] = await db.execute(addReferralDetalsQuery, [
      safe(referredById),
      safe(user_id),
      safe(referredByCode),
    ]);

    if (result.affectedRows > 0) {
      return { status: 200, data: { message: "User Referral added successfully.", result } };
    }

    return { status: 400, data: "Failed to insert user Referral." };
  } catch (error) {
    console.error("addReferralDeatils error:", error);
    throw new Error("Database error");
  }
};

const searchUserforForgotPass = async (emailORphone) => {
  try {
    const val = safe(emailORphone);
    const [user] = await db.execute(getUserDetailsQuery, [val, val]);

    if (!user || user.length === 0) {
      return { status: 400, data: "User does not exist" };
    }

    if (user.length > 1) {
      return { status: 400, data: "Multiple users found" };
    }

    return { status: 200, data: "User found successfully!" };
  } catch (error) {
    console.error("searchUserforForgotPass error:", error);
    throw new Error("Database error while searching for user.");
  }
};

module.exports = {
  getUserDetails,
  searchUser,
  addUserIndb,
  addMerchantIndb,
  searchMerchant,
  searchAdmin,
  addAdminToDb,
  LoginAdminInDb,
  getReferralsIndb,
  updateUserRole,
  getUserByReferralCode,
  addReferralDeatils,
  searchUserforForgotPass,
};
