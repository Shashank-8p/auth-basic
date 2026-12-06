import { asyncHandler } from "../utils/async-handler.js"
//why are we using asyncHandler because we don't want that we miss any try/catch face issue later on
import crypto from "crypto";
import { User } from "../models/user.models.js";
import { ApiError } from "../utils/api-error.js";
import { ApiResponse } from "../utils/api-response.js";
import { sendMail, emailVerifcationMailGenContent } from "../utils/mail.js";

export const registerUser = asyncHandler(async (req, res) => {
    const { email, username, password } = req.body;

    const existingUser = await User.findOne({
        $or: [{ username }, { email }]
    });

    if (existingUser) {
        throw new ApiError(409, "User with email or username already exists");
    }

    // Create user instance to generate token
    const user = new User({ username, email, password });
    const { hashedToken, unHashedToken, tokenExpiry } = user.genTempToken();

    user.emailVerificationToken = hashedToken;
    user.emailVerificationExpiry = tokenExpiry;
    await user.save();

    // Send email verification link
    const verificationUrl = `${process.env.CLIENT_URL}/verify/${unHashedToken}`;
    await sendMail({
        email: user.email,
        subject: "Verify your email",
        mailGenContent: emailVerifcationMailGenContent(user.username, verificationUrl)
    });

    return res.status(201).json(
        new ApiResponse(201, { id: user._id, email: user.email }, "User registered. Please verify your email.")
    );
});

export const verifyUser = asyncHandler(async (req, res) => {
    const { token } = req.params;

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
        emailVerificationToken: hashedToken,
        emailVerificationExpiry: { $gt: Date.now() }
    });

    if (!user) {
        throw new ApiError(400, "Token is invalid or has expired");
    }

    user.isEmailVerifed = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpiry = undefined;
    await user.save();

    return res.status(200).json(
        new ApiResponse(200, {}, "Email verified successfully")
    );
});

export const resendVerificationEmail = asyncHandler(async (req, res) => {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) throw new ApiError(404, "User not found");
    if (user.isEmailVerifed) throw new ApiError(400, "Email is already verified");

    const { hashedToken, unHashedToken, tokenExpiry } = user.genTempToken();
    user.emailVerificationToken = hashedToken;
    user.emailVerificationExpiry = tokenExpiry;
    await user.save();

    const verificationUrl = `${process.env.CLIENT_URL}/verify/${unHashedToken}`;
    await sendMail({
        email: user.email,
        subject: "Resend: Verify your email",
        mailGenContent: emailVerifcationMailGenContent(user.username, verificationUrl)
    });

    return res.status(200).json(new ApiResponse(200, {}, "Verification email resent"));
});

export const loginUser = asyncHandler(async (req, res) => {
    const { email, username, password } = req.body;

    const user = await User.findOne({
        $or: [{ email }, { username }]
    });

    if (!user) throw new ApiError(404, "User does not exist");

    const isPasswordValid = await user.isPasswordCorrect(password);
    if (!isPasswordValid) throw new ApiError(401, "Invalid user credentials");

    if (!user.isEmailVerifed) {
        throw new ApiError(403, "Please verify your email before logging in");
    }

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production" };

    return res
        .status(200)
        .cookie("accessToken", accessToken, cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .json(
            new ApiResponse(200, { user: { _id: user._id, email: user.email, username: user.username }, accessToken, refreshToken }, "Logged in successfully")
        );
});

export const logoutUser = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        { $unset: { refreshToken: 1 } },
        { returnDocument: 'after' }
    );

    const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production" };

    return res
        .status(200)
        .clearCookie("accessToken", cookieOptions)
        .clearCookie("refreshToken", cookieOptions)
        .json(new ApiResponse(200, {}, "Logged out successfully"));
});

export const forgotPasswordRequest = asyncHandler(async (req, res) => {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) throw new ApiError(404, "User does not exist with this email");

    const { hashedToken, unHashedToken, tokenExpiry } = user.genTempToken();
    user.forgortPasswordToken = hashedToken;
    user.forgortPasswordExp = tokenExpiry;
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${unHashedToken}`;
    // Send email with resetUrl using sendMail...

    return res.status(200).json(new ApiResponse(200, {}, "Password reset mail sent"));
});

export const changeCurrentPassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id);
    const isPasswordValid = await user.isPasswordCorrect(oldPassword);

    if (!isPasswordValid) throw new ApiError(400, "Invalid old password");

    user.password = newPassword;
    await user.save();

    return res.status(200).json(new ApiResponse(200, {}, "Password changed successfully"));
});

export const getCurrentUser = asyncHandler(async (req, res) => {
    return res.status(200).json(
        new ApiResponse(200, req.user, "Current user fetched successfully")
    );
});