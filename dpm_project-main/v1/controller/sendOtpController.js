const nodemailer = require("nodemailer");
const redis = require("redis");
const { randomNumber } = require("../services/common");
const authService = require("../services/authService");
const {
  forgotchangePasswordUserInDb,
} = require("../services/forgotPassUserServices");
const {
  validateForgotChangePasswordUser,
  validateUserRegistersendOtp,
  validateUserRegisterverifyOtp,
} = require("../validation/forgotPassValidation");

// Create Redis client

const client = redis.createClient({
  socket: {
    host: "127.0.0.1", // Use IPv4 localhost
    port: 6379, // Default Redis port
  },
});

client
  .connect()
  .then(() => {
    console.log("Connected to Redis");
  })
  .catch((err) => {
    console.error("Failed to connect to Redis:", err);
  });

client.on("error", (err) => {
  console.error("Redis error:", err);
});

// Function to store OTP in Redis
async function storeOTP(email, otp) {
  try {
    const ttl = 300; // 5 minutes
    await client.setEx(email, ttl, otp);
    console.log(`Stored OTP ${otp} for email ${email}`);
  } catch (err) {
    console.error("Error storing OTP in Redis:", err);
    throw new Error("Failed to store OTP");
  }
}

// Generate OTP
function generateOTP(length = 6) {
  return Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
}

// Send OTP
const UserRegistersendOtp = async (req, res) => {
  const { email } = req.body;
  

  if (!email) {
    return res.badRequest({ message: "Email is required" });
  }

  let validateRequest = validateUserRegistersendOtp(req.body);

  if (!validateRequest.isValid) {
    return res.validationError({
      message: `Invalid values in parameters, ${validateRequest.message}`,
    });
  }

  const otp = generateOTP();

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_PASSWORD,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });

  const mailOptions = {
    from: '"DIGITAL PAY MONEY"',
    to: email,
    subject: "DIGITAL PAY MONEY OTP USER VERIFICATION",
    text: `Your OTP is ${otp}`,
    html: `<p>Your OTP is <b>${otp}</b></p>`,
  };

  try {
    await transporter.sendMail(mailOptions);
    await storeOTP(email, otp);
    return res.success({ message: "OTP sent successfully" });
  } catch (error) {
    console.error("Error sending OTP email:", error);
    return res.internalServerError({
      message: "Failed to send OTP. Please try again later.",
    });
  }
};

// Verify OTP
const UserRegisterverifyOtp = async (req, res) => {
  const { email, otp } = req.body;
  try {
    if (!email || !otp) {
      return res.badRequest({ message: "Email and OTP are required" });
    }

    let validateRequest = validateUserRegisterverifyOtp(req.body);

    if (!validateRequest.isValid) {
      return res.validationError({
        message: `Invalid values in parameters, ${validateRequest.message}`,
      });
    }

    const storedOTP = await client.get(email);
    if (!storedOTP) {
      return res.badRequest({ message: "OTP expired or not found" });
    }
    if (storedOTP === otp) {
      await client.del(email);
      return res.success({ message: "OTP verified successfully" });
    } else {
      return res.badRequest({ message: "Invalid OTP. Please try again." });
    }
  } catch (error) {
    console.error("🔴 Error in verifyOtp:", error);
    return res.internalServerError({
      message: "An error occurred while verifying OTP.",
    });
  }
};

// forgot Password  api's

// Send OTP
const forgotPasswordSendOtp = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.badRequest({ message: "Email is required" });
  }

  let validateRequest = validateUserRegistersendOtp(req.body);

  if (!validateRequest.isValid) {
    return res.validationError({
      message: `Invalid values in parameters, ${validateRequest.message}`,
    });
  }

  try {
    // Check if the user exists
    const existingUser = await authService.searchUserforForgotPass(email);
    if (existingUser.status !== 200) {
      return res.badRequest({ message: existingUser.data });
    }

    // Generate OTP
    const otp = await randomNumber();

    // Configure nodemailer
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user: process.env.SMTP_EMAIL,
        pass: process.env.SMTP_PASSWORD,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    // Email content
    const mailOptions = {
      from: '"DIGITAL PAY MONEY" <no-reply@digitalpay.com>',
      to: email,
      subject: "DIGITAL PAY MONEY OTP USER VERIFICATION",
      html: `<p>Your OTP is <b>${otp}</b></p>`,
    };

    // Send email
    await transporter.sendMail(mailOptions);

    // Store OTP in the database or cache
    await storeOTP(email, otp);

    return res.success({ status: "SUCCESS", message: "OTP sent successfully" });
  } catch (error) {
    console.error("Error sending OTP email:", error);
    return res.internalServerError({
      message: "Failed to send OTP. Please try again later.",
    });
  }
};

const forgotChangePasswordUser = async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    // Validate input
    if (!email || !newPassword) {
      return res
        .status(400)
        .json({ message: "Email and new password are required" });
    }
    // { email: 'jony@gmail.com', newPassword: '123456' }
    let validateRequest = validateForgotChangePasswordUser(req.body);

    if (!validateRequest.isValid) {
      return res.validationError({
        message: `Invalid values in parameters, ${validateRequest.message}`,
      });
    }
    // Update password in the database
    const result = await forgotchangePasswordUserInDb({ email, newPassword });
    if (result.status === 400) {
      return res.status(400).json({ message: result.data });
    }

    if (result.status === 409) {
      return res.status(404).json({ message: result.data });
    }

    return res.status(200).json({
      message: "User password changed successfully",
      data: result.data,
    });
  } catch (error) {
    console.error("Error changing password:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  UserRegistersendOtp,
  UserRegisterverifyOtp,
  forgotPasswordSendOtp,
  forgotChangePasswordUser,
};
