const getUserDetailsQuery = `SELECT * FROM users WHERE deleted_at IS NULL AND (email = ? OR phone = ?) `;
const serchUserByEmailQuery = `SELECT *  FROM users WHERE email = ? OR phone = ? AND deleted_at IS NULL `;

// const addServiceIndbQuery = `INSERT INTO users (name, email, password,  phone, dob, role, address, kyc_verified , status ,created_at)
// VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP) `;

const addServiceIndbQuery = `
            INSERT INTO users (name, email, password, phone, dob, role, address, kyc_verified,refer_code, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?,? , CURRENT_TIMESTAMP) `;

const serchMerchantByEmailQuery = ` SELECT * FROM merchants WHERE email = ? OR Phone = ? AND deleted_at IS NULL ; `;

const addMerchantIndbQuery = `INSERT INTO merchants (
  name, email, password, phone, dob, address, business_name, business_type, gst_number, 
  business_address, business_phone, kyc_document, bank_account_number, 
  bank_ifsc, pan_number, role, operating_hours ,created_at
) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)`;

//admin Query
const serchAdminByEmailQuery = ` SELECT * FROM admins WHERE email = ? OR phone_number = ? AND deleted_at IS NULL ; `;
const addAdminIndbQuery = `INSERT INTO admins (full_name, username, email, password, phone_number, dob, address, company_name, verification_code, role, terms_accepted, status , created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? ,CURRENT_TIMESTAMP) `;

// wallet query's
const userWalleteCreate = ` INSERT INTO users_wallets (user_id , balance , created_at )  VALUES ( ? , 0 , CURRENT_TIMESTAMP)`;
const updateWalletBalanceQuery = `UPDATE users_wallets SET balance = balance + ? WHERE user_id = ?`;
const updateWalletTransTypeQuery = `UPDATE wallet_transactions SET status = 'completed' WHERE transaction_id = ?`;
const AddWalletTransQuery = `INSERT INTO wallet_transactions (user_id, transaction_id, type, amount,bonus, status) VALUES (?, ?, ?, ?, ?, ?)`;
const getTransDetailsQuery = ` SELECT * FROM wallet_transactions WHERE transaction_id = ?`;
const getUserBalanceQuery = `SELECT balance FROM users_wallets WHERE user_id = ?`;

const getUserTransHistoryQuery = ` SELECT 
    t.id,
    t.transaction_id,
    t.type,
    t.amount,
    t.sender_id,
    t.receiver_id,
    sender.name AS sender_name,
    receiver.name AS receiver_name,
    t.status,
    t.created_at
FROM 
    wallet_transactions t
LEFT JOIN 
    users sender ON t.sender_id = sender.id
LEFT JOIN 
    users receiver ON t.receiver_id = receiver.id
WHERE 
    t.user_id = ?
ORDER BY created_at DESC;`;

const deductResultIndbQuery = `UPDATE users_wallets SET balance = balance - ? WHERE user_id = ? AND balance >= ?`;
const addAmountResultIndbQuery = `UPDATE users_wallets SET balance = balance + ? WHERE user_id = ?`;
const searchUserByphoneQuery = `SELECT *  FROM users WHERE phone = ? AND deleted_at IS NULL `;
const senderWalletTrnResultQuery = `INSERT INTO wallet_transactions (user_id, transaction_id, type, amount,sender_id,receiver_id, status, created_at) VALUES (?, ?, 'debit', ?, ? ,?,?, CURRENT_TIMESTAMP)`;
const receiverWalletTrnResultQuery = `INSERT INTO wallet_transactions (user_id, transaction_id, type, amount,sender_id,receiver_id, status, created_at) VALUES (?, ?, 'credit', ?,  ? , ? ,?, CURRENT_TIMESTAMP)`;

// transition
const saveTransactionToDbQuery = `INSERT INTO wallet_transactions (user_id, amount, status ,transaction_id ,type , remark  , created_at)
        VALUES (?, ?, ?, ?,?,?, CURRENT_TIMESTAMP ) `;
const updateTransactionStatusInDbQuery = `UPDATE wallet_transactions SET status = ?,payout_id = ? ,contact_id= ?,fund_id = ? , updated_at = CURRENT_TIMESTAMP WHERE id = ?;`;

// recharge
const mobileDeatailsIndbQuery = `INSERT INTO recharge (
    user_id, 
    amount, 
    operator, 
    number, 
    operator_name, 
    reference_id, 
    recharge_type, 
    recharge_status ,
    created_at
) 
VALUES (
    ?, 
    ?, 
    ?, 
    ?, 
    ?, 
    ?, 
    ?, 
     ? , CURRENT_TIMESTAMP );`;
const updateMobileStatusQuery = `UPDATE wallet_transactions SET status = ? , updated_at = CURRENT_TIMESTAMP WHERE id = ?;`;

// bill details
const BillDeatailsIndbQuery = ` INSERT INTO bill_transactions (
    user_id,
    reference_id,
    amount,
    due_date, 
    status,
    recharge_type,
    operatorid,
    operator, 
    created_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP )`;

const UpdateBillDeatailsIndbQuery = ` UPDATE bill_transactions  SET status = ? WHERE id = ? `;

//all  bill

const getBillTransitionDataIndbQuery = `SELECT *  FROM bill_transactions WHERE user_id = ?`;
const getRechargeTransitionDataIndbQuery = ` SELECT *  FROM recharge WHERE user_id = ? `;

//admin query's
const getAllUserListQuery = `SELECT 
    u.name AS Name,
    u.id AS UserId,
    u.email AS EmailId,
    u.created_at AS JoiningDateTime,
    IFNULL(SUM(CASE WHEN wt.type = 'credit' AND wt.sender_id IS NULL THEN wt.amount ELSE 0 END), 0) AS TotalDeposit,
    IFNULL(SUM(CASE WHEN wt.type = 'debit' AND wt.receiver_id IS NULL THEN wt.amount ELSE 0 END), 0) AS TotalWithdraw,
    IFNULL(SUM(CASE WHEN wt.type = 'bonus' THEN wt.amount ELSE 0 END), 0) AS TotalBonus,
    IFNULL(uw.balance, 0) AS AvailableWalletBalance
FROM 
    users u
LEFT JOIN 
    users_wallets uw ON u.id = uw.user_id
LEFT JOIN 
    wallet_transactions wt ON u.id = wt.user_id
WHERE 
    u.deleted_at IS NULL
GROUP BY 
    u.id
ORDER BY 
    u.created_at DESC;
 `;

const changePasswordUserQuery = ` UPDATE users  SET password = ? WHERE id = ? AND deleted_at IS NULL  `;
const getTotalCountQuery = `SELECT 
COUNT(u.id) AS total_users,
SUM(CASE WHEN u.status = '1' THEN 1 ELSE 0 END) AS total_active_users,
SUM(uw.balance) AS total_user_balance
FROM 
users u
LEFT JOIN 
users_wallets uw ON u.id = uw.user_id
WHERE 
u.deleted_at IS NULL;`;

const getActiveUserQuery = `
SELECT * 
FROM users 
WHERE deleted_at IS NULL
ORDER BY created_at DESC
LIMIT 6;
`;

const getAdminByEmailQuery = `SELECT *  FROM admins WHERE email = ? OR phone_number = ? AND deleted_at IS NULL `;

const getLatesthistoryListQuery = `
SELECT 
    t.transaction_id AS reference_id,
    t.created_at AS date,
    t.amount,
    t.status,
    'Wallet Transaction' AS transaction_type
FROM 
    wallet_transactions t

UNION ALL

SELECT 
    r.reference_id,
    r.created_at AS date,
    r.amount,
    r.recharge_status AS status,
    'Recharge' AS transaction_type
FROM 
    recharge r

UNION ALL

SELECT 
    b.reference_id,
    b.created_at AS date,
    b.amount,
    b.status,
    'Bill Transaction' AS transaction_type
FROM 
    bill_transactions b

ORDER BY 
    date DESC
LIMIT 7;

`;

//refral link
const getReferralsQuery = `
    SELECT COUNT(*) AS referral_count
    FROM referrals
    WHERE user_id = ?
    AND created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY);
`;

const updateUserRoleQuery = `    UPDATE users
      SET role = ?
      WHERE id = ?
`;

const getUserByReferralCodeQuery = `
SELECT * 
      FROM users 
      WHERE refer_code = ? And deleted_at IS NULL;
`;

const addReferralDetalsQuery = `
INSERT INTO referrals (user_id, benificial_user_id, referral_code, created_at) VALUES (? , ? ,? , CURRENT_TIMESTAMP );
`;


// const getMerchantUserListQuery = `
// SELECT 
//     u.id AS user_id,
//     u.name AS user_name,
//     u.email AS user_email,
//     u.phone AS user_phone,
//     u.role AS user_role,
//     uw.balance AS user_balance,
//     u.created_at AS user_created_at
// FROM 
//     users u
// LEFT JOIN 
//     referrals r 
// ON 
//     u.id = r.benificial_user_id
//     LEFT JOIN 
//     users_wallets uw
// ON 
//     r.benificial_user_id = uw.user_id
// WHERE 
//     r.user_id = ?;
// `


const getMerchantUserListQuery = `
SELECT 
    u.id AS user_id,
    u.name AS user_name,
    u.email AS user_email,
    u.created_at AS user_created_at,
    IFNULL(SUM(CASE WHEN wt.type = 'credit' AND wt.sender_id IS NULL THEN wt.amount ELSE 0 END), 0) AS total_deposit,
    IFNULL(SUM(CASE WHEN wt.type = 'debit' AND wt.receiver_id IS NULL THEN wt.amount ELSE 0 END), 0) AS total_withdraw,
    IFNULL(SUM(CASE WHEN wt.type = 'bonus' THEN wt.amount ELSE 0 END), 0) AS total_bonus,
    IFNULL(uw.balance, 0) AS available_wallet_balance
FROM 
    users u
LEFT JOIN 
    referrals r ON u.id = r.benificial_user_id
LEFT JOIN 
    users_wallets uw ON u.id = uw.user_id
LEFT JOIN 
    wallet_transactions wt ON u.id = wt.user_id
WHERE 
    r.user_id = ?
GROUP BY 
    u.id
ORDER BY 
    u.created_at DESC;
`;

// forgot password

const forgotchangePasswordUserQuery = ` UPDATE users  SET password = ? WHERE email = ? AND deleted_at IS NULL  `;


module.exports = {
  getUserDetailsQuery,
  serchUserByEmailQuery,
  addServiceIndbQuery,
  addMerchantIndbQuery,
  serchMerchantByEmailQuery,
  serchAdminByEmailQuery,
  addAdminIndbQuery,
  updateWalletBalanceQuery,
  updateWalletTransTypeQuery,
  AddWalletTransQuery,
  getTransDetailsQuery,
  getUserBalanceQuery,
  getUserTransHistoryQuery,
  userWalleteCreate,
  deductResultIndbQuery,
  addAmountResultIndbQuery,
  searchUserByphoneQuery,
  senderWalletTrnResultQuery,
  receiverWalletTrnResultQuery,
  saveTransactionToDbQuery,
  updateTransactionStatusInDbQuery,
  mobileDeatailsIndbQuery,
  updateMobileStatusQuery,
  BillDeatailsIndbQuery,
  UpdateBillDeatailsIndbQuery,
  getBillTransitionDataIndbQuery,
  getRechargeTransitionDataIndbQuery,
  getAllUserListQuery,
  changePasswordUserQuery,
  getTotalCountQuery,
  getActiveUserQuery,
  getAdminByEmailQuery,
  getLatesthistoryListQuery,
  getReferralsQuery,
  updateUserRoleQuery,
  getUserByReferralCodeQuery,
  addReferralDetalsQuery,
  getMerchantUserListQuery ,
  forgotchangePasswordUserQuery
};

// const express = require('express');
// const router = express.Router();
// const db = require('./db'); // Assume a DB connection utility is available

// router.post('/wallet/transfer', async (req, res) => {
//   const { sender_id, receiver_id, amount } = req.body;

//   if (!sender_id || !receiver_id || !amount) {
//     return res.status(400).json({ error: 'Sender, receiver, and amount are required.' });
//   }

//   const connection = await db.getConnection();
//   try {
//     // Start transaction
//     await connection.beginTransaction();

//     // Deduct amount from sender's wallet
//     const [deductResult] = await connection.execute(
//       `UPDATE users_wallets SET balance = balance - ? WHERE user_id = ? AND balance >= ?`,
//       [amount, sender_id, amount]
//     );
//     if (deductResult.affectedRows === 0) {
//       throw new Error('Insufficient funds or invalid sender.');
//     }

//     // Add amount to receiver's wallet
//     const [addResult] = await connection.execute(
//       `UPDATE users_wallets SET balance = balance + ? WHERE user_id = ?`,
//       [amount, receiver_id]
//     );
//     if (addResult.affectedRows === 0) {
//       throw new Error('Invalid receiver.');
//     }

//     // Log transaction for sender
//     const transactionId = `TXN-${Date.now()}`; // Unique transaction ID
//     await connection.execute(
//       `INSERT INTO wallet_transactions (user_id, transaction_id, type, amount, status, created_at) VALUES (?, ?, 'debit', ?, 'success', CURRENT_TIMESTAMP)`,
//       [sender_id, transactionId, amount]
//     );

//     // Log transaction for receiver
//     await connection.execute(
//       `INSERT INTO wallet_transactions (user_id, transaction_id, type, amount, status, created_at) VALUES (?, ?, 'credit', ?, 'success', CURRENT_TIMESTAMP)`,
//       [receiver_id, transactionId, amount]
//     );

//     // Commit transaction
//     await connection.commit();

//     res.json({ message: 'Transfer successful.', transactionId });
//   } catch (error) {
//     // Rollback transaction on error
//     await connection.rollback();
//     res.status(500).json({ error: error.message });
//   } finally {
//     connection.release();
//   }
// });

// module.exports = router;
