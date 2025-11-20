const { forgotChangePasswordUser, UserRegisterverifyOtp, forgotPasswordSendOtp } = require("../controller/sendOtpController");

const router = require("express").Router();

// user 
router.post("/changePassSendOtp" , forgotPasswordSendOtp );
router.post("/verifyOtp" , UserRegisterverifyOtp );
router.post("/resetPassword", forgotChangePasswordUser);



module.exports = router;