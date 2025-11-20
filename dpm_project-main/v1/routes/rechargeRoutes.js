const { getoperatorName  , postmobileRecharge, getOperatorOrCircleData, getBrowserPlan, postdthRecharge, getRechargeTransitionData } = require("../controller/rechargeController");
const authenticateJWT = require("../middlware/loginUser");

const router = require("express").Router();
 


// Mobile recharge route


router.post('/getOperater' , getoperatorName );
router.post('/mobile-rechargeSumbit' ,authenticateJWT , postmobileRecharge );
router.post('/dth-rechargeSumbit' ,authenticateJWT ,  postdthRecharge );
router.post('/getOperaterOrCricle' , getOperatorOrCircleData );
router.post('/getbrowerPlan' , getBrowserPlan );
router.get('/getMobileTrans/:id'   , authenticateJWT, getRechargeTransitionData ) ;


module.exports = router;
 
 