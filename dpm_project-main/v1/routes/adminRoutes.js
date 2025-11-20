const { AdminLogin } = require("../controller/authController");
const {
  getAllUserList,
  changePasswordUser,
  getTotalCount,
  getActiveUser,
  getLatesthistoryList,
  getMerchantUserList,
} = require("../controller/userListController");

const router = require("express").Router();

// Admin routes
router.post("/admin-login", AdminLogin);
router.get("/getUserList", getAllUserList);
router.post("/change-paasword", changePasswordUser);
router.get("/getTotalCount", getTotalCount);
router.get("/getActiveUser", getActiveUser);
router.get("/getLatestHistory", getLatesthistoryList);

//merchant Api


router.get("/merchant-Users/:id", getMerchantUserList);

module.exports = router;
