import { Router } from "express";
import { validate } from "../middlewares/validator.middleware.js";
import { verifyJWT } from "../middlewares/auth.middlewares.js";
import { userRegistrationValidator, userLoginValidator } from "../validators/index.js";
import {
    registerUser,
    verifyUser,
    resendVerificationEmail,
    loginUser,
    logoutUser,
    forgotPasswordRequest,
    changeCurrentPassword,
    getCurrentUser
} from "../controllers/auth.controllers.js";

const router = Router();

// Public routes
router.post("/register", userRegistrationValidator(), validate, registerUser);
router.get("/verify/:token", verifyUser);
router.post("/resend-verification", resendVerificationEmail);
router.post("/login", userLoginValidator(), validate, loginUser);
router.post("/forgot-password", forgotPasswordRequest);

// Secured / Protected routes (require valid access token)
router.post("/logout", verifyJWT, logoutUser);
router.post("/change-password", verifyJWT, changeCurrentPassword);
router.get("/profile", verifyJWT, getCurrentUser);

export default router;