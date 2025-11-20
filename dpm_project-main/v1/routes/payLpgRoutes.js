const { payLpgBillResponse, getLpgBillDetails, getLPGOperaterbill } = require("../controller/payLpgBillController");
const authenticateJWT = require("../middlware/loginUser");

 
const router = require("express").Router();

// LPG api's 
router.post('/payLPGBill' ,authenticateJWT , payLpgBillResponse );
router.post('/getLPGbillDetails' ,authenticateJWT, getLpgBillDetails );
router.post('/getLpgOperaterbill' ,authenticateJWT, getLPGOperaterbill );

module.exports = router;