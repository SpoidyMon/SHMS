import express from "express";
import authController from "../controller/auth.controller.js";
import reqAuth from "../middleware/reqAuth.middleware.js";

const authrouter = express.Router();

authrouter.post("/register", authController.registerController);
authrouter.post("/login", authController.loginController);
authrouter.post("/logout", authController.logoutController);

authrouter.get("/logout", authController.logoutController);
authrouter.get("/getme", reqAuth, authController.getMeController);
authrouter.post("/verify-email", authController.verifyEmailController);
authrouter.get("/verify-email", authController.verifyEmailController);
authrouter.post("/resend-otp", authController.resendOtpController);


authrouter.post("/forget-password",authController.forgetPasswordController)
authrouter.post("/reset-password",authController.resetPasswordController)

//for admin invited staff set password
authrouter.post("/set-password",authController.setPasswordforInvited)

export default authrouter;

// import express from "express";
// import authController from "../controller/auth.controller.js";
// import reqAuth from "../middleware/reqAuth.middleware.js";
// import createRateLimiter from "../middleware/rateLimit.middleware.js";

// const authrouter = express.Router();

// const authLimiter = createRateLimiter({
//     windowMs: 15 * 60 * 1000,
//     max: 15,
//     message: "Too many authentication attempts. Please try again later.",
// });

// authrouter.post("/register", authLimiter, authController.registerController);
// authrouter.post("/login", authLimiter, authController.loginController);
// authrouter.post("/logout", authController.logoutController);

// authrouter.get("/getme", reqAuth, authController.getMeController);
// authrouter.post("/verify-email", authLimiter, authController.verifyEmailController);
// authrouter.get("/verify-email", authLimiter, authController.verifyEmailController);
// authrouter.post("/resend-otp", authLimiter, authController.resendOtpController);

// authrouter.post("/forget-password", authLimiter, authController.forgetPasswordController);
// authrouter.post("/reset-password", authLimiter, authController.resetPasswordController);

// // For admin invited staff set password
// authrouter.post("/set-password", authController.setPasswordforInvited);

// export default authrouter;
