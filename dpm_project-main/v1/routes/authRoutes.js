const {  UserRegister, MerchantRegister, AdminRegister, UserLogin } = require("../controller/authController");
const { UserRegistersendOtp, UserRegisterverifyOtp } = require("../controller/sendOtpController");

const router = require("express").Router();

// user login route
// router.post("/login", login );
// router.post("/reg" , signUp );


// Admin 
// router.post("/adminLogin" , AdminLogin ) ; 




// user 
router.post("/sendOtp" , UserRegistersendOtp );
router.post("/verifyOtp" , UserRegisterverifyOtp );

router.post("/userReg" , UserRegister );
router.post("/merchantReg" , MerchantRegister );
router.post("/adminReg" , AdminRegister);



// userLogin  
router.post("/userLogin" , UserLogin);












module.exports = router;
