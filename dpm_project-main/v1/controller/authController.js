// authController.js

const authService = require("../services/authService");
const { hashPassword } = require("../services/common");
const { createWalletInDb } = require("../services/getPaymentsServices");
const {
  validateAdminLogin,
  validateUserReg,
  validateMerchantReg,
  validateAdminReg,
  validateUserLogin,
} = require("../validation/authValidation");
const { v4: uuidv4 } = require("uuid");

/* ----------------------------- Admin Login ----------------------------- */
const AdminLogin = async (req, res) => {
  try {
    console.log("AdminLogin - REQ BODY:", req.body);

    let { emailORphone, password } = req.body;
    if (!emailORphone || !password) {
      return res.badRequest({
        message:
          "Insufficient request parameters! email and password is required.",
      });
    }

    emailORphone = String(emailORphone).trim();
    password = String(password).trim();

    let validateRequest = validateAdminLogin({
      emailORphone,
      password,
    });

    if (!validateRequest.isValid) {
      return res.validationError({
        message: `Invalid values in parameters, ${validateRequest.message}`,
      });
    }

    let result = await authService.LoginAdminInDb({
      emailORphone,
      password,
    });

    if (result && result.status === 400) {
      return res.badRequest({ message: result.data });
    }

    return res.success({
      data: result.data,
      message: "Login successful.",
    });
  } catch (error) {
    console.error("AdminLogin error:", error);
    return res.internalServerError({ message: error.message });
  }
};

/* --------------------------- User Registration -------------------------- */
const UserRegister = async (req, res) => {
  try {
    console.log("UserRegister - raw REQ BODY:", req.body);

    // Force role = user
    req.body.role = "user";

    // Destructure incoming values (keep raw for logs)
    let {
      email,
      password,
      name,
      phone,
      dob,
      role,
      address,
      kyc_verified,
      refrel_code,
    } = req.body;

    // Normalize phone: keep only digits (string). This avoids parseFloat/parseInt issues.
    const normalizedPhoneStr =
      phone !== undefined && phone !== null
        ? String(phone).replace(/\D/g, "")
        : "";

    // Overwrite phone on req.body so validation sees normalized phone
    req.body.phone = normalizedPhoneStr;

    console.log("UserRegister - normalized phone:", normalizedPhoneStr);

    // Validate request body
    const validateRequest = validateUserReg(req.body);
    console.log("UserRegister - validateRequest:", validateRequest);

    if (!validateRequest.isValid) {
      return res.validationError({
        message: `Invalid values in parameters: ${validateRequest.message}`,
      });
    }

    // Check if user already exists - pass correct key name 'phone'
    const existingUser = await authService.searchUser({
      email,
      phone: normalizedPhoneStr,
    });

    console.log("UserRegister - existingUser:", existingUser);

    if (existingUser && existingUser.status === 200) {
      return res.badRequest({
        message: "Email or Phone Number is already registered.",
      });
    }

    // Referral handling
    let referralUserDetails;
    if (refrel_code) {
      const referralUserDetailsresult =
        await authService.getUserByReferralCode(refrel_code);

      console.log(
        "UserRegister - referralUserDetailsresult:",
        referralUserDetailsresult
      );

      if (
        !referralUserDetailsresult ||
        referralUserDetailsresult.status !== 200
      ) {
        return res.badRequest({ message: "Invalid referral code." });
      }
      referralUserDetails = referralUserDetailsresult.data || [];
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Generate short referral code
    const generateShortUID = () => uuidv4().slice(0, 8).toUpperCase();
    const generateReferCode = generateShortUID();

    // Build newUser object - ensure keys match your DB columns
    const newUser = {
      email,
      password: hashedPassword,
      name,
      phone: normalizedPhoneStr, // normalized digits string
      dob, // ensure frontend sends YYYY-MM-DD
      role,
      address,
      kyc_verified: kyc_verified === true || kyc_verified === "true" ? 1 : 0,
      referral_code: generateReferCode, // use DB-friendly name 'referral_code'
      status: 1,
    };

    console.log("UserRegister - newUser payload for DB:", newUser);

    // Insert user into DB
    const result = await authService.addUserIndb(newUser);
    console.log("UserRegister - addUserIndb result:", result);

    if (!result) {
      return res.internalServerError({ message: "No response from addUserIndb." });
    }

    if (result.status === 400) {
      return res.badRequest({ message: result.data || "Failed to create user." });
    }

    // Ensure insertId exists
    const user_id = result.data && result.data.insertId ? result.data.insertId : null;
    if (!user_id) {
      console.error("UserRegister - Missing insertId in result.data:", result.data);
      // If you have a deleteUserById function you could rollback here.
      return res.internalServerError({ message: "User created but missing id." });
    }

    // Create wallet for user
    const userWalletCreate = await createWalletInDb(user_id);
    console.log("UserRegister - createWalletInDb:", userWalletCreate);

    if (!userWalletCreate || userWalletCreate.status === 400) {
      // Optionally: rollback user creation if wallet fails (if supported)
      return res.badRequest({ message: "Issue while creating user wallet." });
    }

    // Add referral details if applicable
    let addreferCodeResult;
    if (refrel_code) {
      addreferCodeResult = await authService.addReferralDeatils(
        user_id,
        referralUserDetails
      );
      console.log("UserRegister - addreferCodeResult:", addreferCodeResult);

      if (addreferCodeResult?.status === 200) {
        // Check referrals and upgrade if needed
        await checkReferralsWithinLast7Days(referralUserDetails);
      }
    }

    // Success response
    return res.success({
      message: "User registered successfully.",
      data: result.data,
    });
  } catch (error) {
    console.error("UserRegister - Registration error:", error);
    return res.internalServerError({ message: error.message });
  }
};

/* -------------------------- Merchant Registration ------------------------ */
const MerchantRegister = async (req, res) => {
  try {
    req.body["role"] = "merchant";

    let {
      email,
      password,
      name,
      phone,
      dob,
      role,
      address,
      kyc_verified,
      business_name,
      business_type,
      gst_number,
      business_address,
      business_phone,
      kyc_document,
      bank_account_number,
      bank_ifsc,
      pan_number,
      operating_hours,
    } = req.body;

    // Normalize phone
    const normalizedPhoneStr =
      phone !== undefined && phone !== null
        ? String(phone).replace(/\D/g, "")
        : "";
    req.body["phone"] = normalizedPhoneStr;

    // If business phone present, normalize it too
    if (business_phone) {
      req.body["business_phone"] = String(business_phone).replace(/\D/g, "");
    }

    console.log("MerchantRegister - normalized phone:", req.body.phone);

    // Validate merchant data
    let validateRequest = validateMerchantReg(req.body);
    console.log("MerchantRegister - validateRequest:", validateRequest);

    if (!validateRequest.isValid) {
      return res.validationError({
        message: `Invalid values in parameters: ${validateRequest.message}`,
      });
    }

    // Check if merchant exists - pass normalized phone
    const existingUser = await authService.searchMerchant({
      email,
      phone: normalizedPhoneStr,
    });

    console.log("MerchantRegister - existingUser:", existingUser);

    if (existingUser && existingUser.status === 200) {
      return res.badRequest({
        message: "Email or Phone Number is already registered.",
      });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    const newMerchant = {
      email,
      password: hashedPassword,
      name,
      phone: normalizedPhoneStr,
      dob,
      role,
      address,
      kyc_verified: kyc_verified === true || kyc_verified === "true" ? 1 : 0,
      business_name,
      business_type,
      gst_number,
      business_address,
      business_phone: req.body.business_phone || business_phone,
      kyc_document,
      bank_account_number,
      bank_ifsc,
      pan_number,
      operating_hour: operating_hours || "9:00 AM - 6:00 PM",
      status: 1,
    };

    console.log("MerchantRegister - newMerchant:", newMerchant);

    let result = await authService.addMerchantIndb(newMerchant);
    console.log("MerchantRegister - addMerchantIndb result:", result);

    if (!result) {
      return res.internalServerError({ message: "No response from addMerchantIndb." });
    }
    if (result.status === 400) {
      return res.badRequest({ message: result.data || "Failed to create merchant." });
    }

    return res.success({
      message: "Merchant registered successfully.",
      data: result.data,
    });
  } catch (error) {
    console.error("MerchantRegister - Registration error:", error);
    return res.internalServerError({
      message: "An error occurred while registering the merchant.",
    });
  }
};

/* --------------------------- Admin Register ----------------------------- */
const AdminRegister = async (req, res) => {
  try {
    let {
      fullName,
      username,
      email,
      phoneNumber,
      password,
      role,
      companyName,
      address,
      verificationCode,
      termsAccepted,
    } = req.body;

    // Normalize phoneNumber if present
    if (phoneNumber) {
      req.body.phoneNumber = String(phoneNumber).replace(/\D/g, "");
    }

    let validateRequest = validateAdminReg(req.body);

    if (!validateRequest.isValid) {
      return res.validationError({
        message: `Invalid values in parameters: ${validateRequest.message}`,
      });
    }

    const existingUser = await authService.searchAdmin({
      email,
      phone: req.body.phoneNumber,
    });

    if (existingUser && existingUser.status === 200) {
      return res.badRequest({
        message: "Email or Phone Number is already registered.",
      });
    }

    const hashedPassword = await hashPassword(password);

    const newAdmin = {
      full_name: fullName,
      username,
      email,
      password: hashedPassword,
      phone_number: req.body.phoneNumber || phoneNumber,
      role,
      company_name: companyName,
      address,
      verification_code: verificationCode,
      terms_accepted: termsAccepted ? 1 : 0,
      status: 1,
    };

    let result = await authService.addAdminToDb(newAdmin);
    console.log("AdminRegister - addAdminToDb result:", result);

    if (!result) {
      return res.internalServerError({ message: "No response from addAdminToDb." });
    }
    if (result.status === 400) {
      return res.badRequest({ message: result.data || "Failed to create admin." });
    }

    return res.success({
      message: "Admin registered successfully.",
      data: result.data,
    });
  } catch (error) {
    console.error("AdminRegister - error:", error);
    return res.internalServerError({
      message: "An error occurred while registering the admin.",
    });
  }
};

/* ----------------------------- Logout ---------------------------------- */
const logout = async (req, res) => {
  try {
    return res.success({ message: "Logged Out Successfully" });
  } catch (error) {
    return res.internalServerError({ message: error.message });
  }
};

/* ---------------------------- User Login ------------------------------- */
const UserLogin = async (req, res) => {
  try {
    console.log("UserLogin - REQ BODY:", req.body);

    let { emailORphone, password } = req.body;
    if (!emailORphone || !password) {
      return res.badRequest({
        message:
          "Insufficient request parameters! email and password is required.",
      });
    }

    emailORphone = String(emailORphone).trim();
    password = String(password).trim();

    let validateRequest = validateUserLogin({
      emailORphone,
      password,
    });

    if (!validateRequest.isValid) {
      return res.validationError({
        message: `Invalid values in parameters, ${validateRequest.message}`,
      });
    }

    let result = await authService.getUserDetails(emailORphone, password);
    console.log("UserLogin - getUserDetails result:", result);

    if (result && result.status === 400) {
      return res.badRequest({ message: result.data });
    }
    return res.success({
      data: result.data,
      message: "Login successful.",
    });
  } catch (error) {
    console.error("UserLogin - error:", error);
    return res.internalServerError({ message: error.message });
  }
};

/* ------------------------- Referral Helpers ---------------------------- */
const checkReferralsWithinLast7Days = async (referralUserDetails) => {
  try {
    const referrals = await authService.getReferralsIndb(referralUserDetails);
    if (referrals && referrals.status === 200) {
      if (referrals.data && referrals.data[0] && referrals.data[0].referral_count >= 7) {
        await upgradeToMerchant(referralUserDetails);
      }
    }
  } catch (err) {
    console.error("checkReferralsWithinLast7Days error:", err);
    // non-fatal: don't throw further to avoid breaking registration flow
  }
};

const upgradeToMerchant = async (referralUserDetails) => {
  try {
    if (!referralUserDetails || !referralUserDetails[0]) {
      throw new Error("Invalid referralUserDetails for upgrade");
    }
    const updateUserRole = await authService.updateUserRole(
      referralUserDetails[0].id,
      "merchant"
    );
    if (updateUserRole.status !== 200) {
      throw new Error("Failed to upgrade user to merchant.");
    }
    console.log(
      `User with ID ${referralUserDetails[0].id} has been upgraded to merchant.`
    );
  } catch (err) {
    console.error("upgradeToMerchant error:", err);
  }
};

module.exports = {
  UserRegister,
  MerchantRegister,
  AdminRegister,
  UserLogin,
  AdminLogin,
};
