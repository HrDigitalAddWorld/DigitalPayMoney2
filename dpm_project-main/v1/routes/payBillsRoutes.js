const { getFastTagBillDetails, payFastagBill } = require("../controller/fastagController");
const { getBillOperatorName, getBillDetails, payBillResponse, getLicBillDetails, payLicBillResponse } = require("../controller/payBillsController");
const { getBillTransitionData } = require("../controller/payLpgBillController");
const authenticateJWT = require("../middlware/loginUser");
 
const router = require("express").Router();
 


// Bill route


router.post('/getOperaterbill' ,authenticateJWT, getBillOperatorName );
router.post('/getbillDetails' ,authenticateJWT , getBillDetails );
router.post('/payBill' ,authenticateJWT , payBillResponse );
router.get('/bill-transition/:id' ,authenticateJWT , getBillTransitionData )
 

//Lic Bill api's 

router.post('/getLicbillDetails' ,authenticateJWT, getLicBillDetails );
router.post('/payLicBill' ,authenticateJWT, payLicBillResponse );


//Fastag Bill api's 

router.post('/getfastTagBillDetails' , getFastTagBillDetails );
router.post('/payfastagBill' , payFastagBill );



module.exports = router;
 
 