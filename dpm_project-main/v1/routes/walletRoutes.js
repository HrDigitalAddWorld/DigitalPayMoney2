const router = require("express").Router();
const { transferWtWMoney } = require("../controller/walletController");
const { walletToBankTrns } = require("../controller/walletToBankController");
const authenticateJWT = require("../middlware/loginUser");
 


// dashboard route

// router.post("/dashboard" , Dashboard );

router.post('/wallet/transfer-to-bank' ,authenticateJWT , walletToBankTrns );
router.post('/transferWalletMoney' , authenticateJWT ,  transferWtWMoney );
 





module.exports = router;