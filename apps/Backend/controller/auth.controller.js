import { prisma as Prisma } from "../config/database.js";
import config from "../config/config.js";
import bcrypt from "bcryptjs";
import JWT from "jsonwebtoken";
import crypto from "crypto"
import { sendEmail } from "../Services/email.server.js";
import { generateSecureOtp, getOtpHtml } from "../Utils/util.js";
import logAudit from "../config/logs.audit.js";

const ALLOWED_PUBLIC_ROLES = ["SUPERVISOR", "MANAGER", "CHEF", "WAITER"];

const normalizeEmail = (email) => (typeof email === "string" ? email.trim().toLowerCase() : "");

const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
};

const sanitizer = (user) => {
    if (!user) return null;
    return {
        id: user.id,
        username: user.username,
        email: user.email,
        mobileNo: user.mobileNo,
        role: user.role,
        hotelId: user.hotelId ?? null,
        ...(user.role === "ADMIN" && Array.isArray(user.ownedHotels)
            ? { hotels: user.ownedHotels }
            : {}),
        verified: user.verified,
        createdAt: user.createdAt
    };
};

const registerController = async (req, res) => {
    try {
        const { username, email, password, mobileNo, role } = req.body ?? {};
        const trimmedUsername = typeof username === "string" ? username.trim() : "";
        const normalizedEmail = normalizeEmail(email);
        const trimmedMobile = typeof mobileNo === "string" ? mobileNo.trim() : "";
        const normalizedRole = typeof role === "string" ? role.trim().toUpperCase() : "";

        if (!trimmedUsername || !normalizedEmail || !password || !trimmedMobile || !normalizedRole) {
            return res.status(400).json({
                message: "Username, email, mobile no, role and password are required"
            });
        }

        if (typeof password !== "string" || password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters long"
            });
        }

        if (normalizedRole === "ADMIN") {
            return res.status(403).json({
                success: false,
                message: "U can't register as an Admin"
            })
        }

        if (!ALLOWED_PUBLIC_ROLES.includes(normalizedRole)) {
            return res.status(400).json({
                success: false,
                message: "Role must be one of SUPERVISOR, MANAGER, CHEF, or WAITER"
            });
        }

        const existingUser = await Prisma.user.findUnique({
            where: { email: normalizedEmail }
        });

        if (existingUser) {
            return res.status(409).json({
                message: "User already exists"
            });
        }

        const hashedpassword = await bcrypt.hash(password, 10);

        const newUser = await Prisma.user.create({
            data: {
                username: trimmedUsername,
                email: normalizedEmail,
                mobileNo: trimmedMobile,
                role: normalizedRole,
                hashedpassword
            }
        });

        const otp = generateSecureOtp();
        const html = getOtpHtml(otp);
        const otpHash = await bcrypt.hash(otp, 10);

        await Prisma.otp.create({
            data: {
                otphash: otpHash,
                userId: newUser.id,
                expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
            }
        });

        await sendEmail(normalizedEmail, "OTP Verification", `Your OTP code is ${otp}`, html);

        return res.status(201).json({
            message: "User registered successfully. Please verify your email with the OTP sent.",
            user: sanitizer(newUser)
        });
    } catch (error) {
        console.error("Error in registerController: ", error);
        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

const loginController = async (req, res) => {
    try {
        const { email, password } = req.body ?? {};
        const normalizedEmail = normalizeEmail(email);

        if (!normalizedEmail || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const registeredUser = await Prisma.user.findUnique({
            where: { email: normalizedEmail },
            include: {
                ownedHotels: {
                    select: {
                        id: true,
                        name: true,
                        isActive: true
                    },
                    orderBy: {
                        createdAt: "desc"
                    }
                }
            }
        });

        if (!registeredUser) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        if (!registeredUser.verified) {
            return res.status(403).json({
                message: "Email not verified. Please verify your email before logging in."
            });
        }

        if (!registeredUser.isActive || registeredUser.status === "DISABLED" || registeredUser.deletedAt) {

            await logAudit({
                req,
                action: "LOGIN_FAILED_FOR_DEACTIVATED_USER",
                entityType: "User",
                entityId: String(registeredUser.id),
                metadata: { name: registeredUser.username, role: registeredUser.role },
            });

            return res.status(403).json({
                message: "This account has been disabled or removed."
            });
        }

        if (!registeredUser.hashedpassword) {
            return res.status(403).json({
                message: "Account setup is incomplete. Please set your password using your invitation link."
            });
        }

        const isPasswordValid = await bcrypt.compare(password, registeredUser.hashedpassword);
        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = JWT.sign(
            {
                id: registeredUser.id,
                username: registeredUser.username,
                role: registeredUser.role,
                tokenVersion: registeredUser.tokenVersion
            },
            config.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.cookie("token", token, {
            ...COOKIE_OPTIONS,
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            message: "User logged in successfully",
            token,
            user: sanitizer(registeredUser)
        });
    } catch (error) {
        console.error("Error in loginController: ", error);
        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

const logoutController = async (req, res) => {
    try {
        res.clearCookie("token", COOKIE_OPTIONS);

        return res.status(200).json({
            message: "User logged out successfully"
        });
    } catch (error) {
        console.error("Error in logoutController: ", error);
        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

const getMeController = async (req, res) => {
    try {
        if (!req.user?.id) {
            return res.status(401).json({
                message: "Unauthorized: No authenticated user",
                user: null
            });
        }

        const user = await Prisma.user.findUnique({
            where: {
                id: req.user.id
            },
            include: {
                ownedHotels: {
                    select: {
                        id: true,
                        name: true,
                        isActive: true
                    },
                    orderBy: {
                        createdAt: "desc"
                    }
                }
            }
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found",
                user: null
            });
        }

        return res.status(200).json({
            message: "User data fetched successfully",
            user: sanitizer(user)
        });
    } catch (error) {
        console.error("Error in getMeController: ", error);
        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

const verifyEmailController = async (req, res) => {
    try {
        const rawEmail = req.body?.email || req.query?.email;
        const email = normalizeEmail(rawEmail);
        const otp = req.body?.otp || req.query?.otp;

        if (!email || !otp) {
            return res.status(400).json({
                message: "Email and OTP are required"
            });
        }

        const user = await Prisma.user.findUnique({
            where: { email }
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (user.verified) {
            return res.status(400).json({
                message: "Email is already verified. Please login."
            });
        }

        const latestOtp = await Prisma.otp.findFirst({
            where: {
                userId: user.id
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        if (!latestOtp) {
            return res.status(400).json({
                message: "No OTP found. Please request a new verification code."
            });
        }

        const isExpired = latestOtp.expiresAt
            ? new Date() > new Date(latestOtp.expiresAt)
            : (Date.now() - new Date(latestOtp.createdAt).getTime()) > 10 * 60 * 1000;

        if (isExpired) {
            await Prisma.otp.deleteMany({
                where: { userId: user.id }
            });
            return res.status(400).json({
                message: "OTP has expired. Please request a new verification code."
            });
        }

        const isOtpValid = await bcrypt.compare(otp.toString(), latestOtp.otphash);
        if (!isOtpValid) {
            return res.status(400).json({
                message: "Invalid OTP code"
            });
        }

        const verifiedUser = await Prisma.user.update({
            where: {
                id: user.id
            },
            data: {
                verified: true,
                status: 'ACTIVE'
            },
            include: {
                ownedHotels: {
                    select: {
                        id: true,
                        name: true,
                        isActive: true
                    },
                    orderBy: {
                        createdAt: "desc"
                    }
                }
            }
        });

        await Prisma.otp.deleteMany({
            where: {
                userId: user.id
            }
        });

        const token = JWT.sign(
            {
                id: verifiedUser.id,
                username: verifiedUser.username,
                role: verifiedUser.role,
                tokenVersion: verifiedUser.tokenVersion
            },
            config.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.cookie("token", token, {
            ...COOKIE_OPTIONS,
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            message: "User verified successfully",
            token,
            user: sanitizer(verifiedUser)
        });
    } catch (error) {
        console.error("Error in verifyEmailController: ", error);
        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

const resendOtpController = async (req, res) => {
    try {
        const email = normalizeEmail(req.body?.email);
        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        const user = await Prisma.user.findUnique({
            where: { email }
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (user.verified) {
            return res.status(400).json({
                message: "Email is already verified"
            });
        }

        // Delete any existing OTPs
        await Prisma.otp.deleteMany({
            where: { userId: user.id }
        });

        const otp = generateSecureOtp();
        const html = getOtpHtml(otp);
        const otpHash = await bcrypt.hash(otp, 10);

        await Prisma.otp.create({
            data: {
                otphash: otpHash,
                userId: user.id,
                expiresAt: new Date(Date.now() + 10 * 60 * 1000)
            }
        });

        await sendEmail(email, "OTP Verification", `Your new OTP code is ${otp}`, html);

        return res.status(200).json({
            message: "New OTP sent successfully"
        });
    } catch (error) {
        console.error("Error in resendOtpController: ", error);
        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

const forgetPasswordController = async (req, res) => {
    try {
        const email = normalizeEmail(req.body?.email);
        if (!email) {
            return res.status(400).json({
                message: "Email is not provided"
            })
        }

        const user = await Prisma.user.findUnique({
            where: {
                email
            }
        })

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            })
        }

        if (!user.verified) {
            return res.status(403).json({
                message: "Email is not verified, Please verify "
            })
        }

        await Prisma.otp.deleteMany({
            where: {
                userId: user.id
            }
        })

        const otp = generateSecureOtp();
        const html = getOtpHtml(otp);
        const otpHash = await bcrypt.hash(otp, 10);

        await Prisma.otp.create({
            data: {
                otphash: otpHash,
                userId: user.id,
                expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
            }
        })

        await sendEmail(email, "OTP Verification", `Your OTP is ${otp}`, html);

        return res.status(200).json({
            message: "Password Reset Otp has been sent"
        })


    } catch (error) {
        console.error("Error in forgotPasswordController: ", error);
        return res.status(500).json({
            message: "Internal Server Error"
        });
    }

}


const resetPasswordController = async (req, res) => {
    try {
        const email = normalizeEmail(req.body?.email);
        const { otp, newPassword } = req.body ?? {};

        if (!email || !otp || !newPassword) {
            return res.status(400).json({
                message: "All credentials required"
            });
        }

        if (typeof newPassword !== "string" || newPassword.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters long"
            });
        }

        const user = await Prisma.user.findUnique({
            where: {
                email
            }
        })

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            })
        }

        const latestOtp = await Prisma.otp.findFirst({
            where: {
                userId: user.id
            },
            orderBy: {
                createdAt: "desc"
            }
        })

        if (!latestOtp) {
            return res.status(400).json({
                message: "No OTP found. Please request a new verification code."
            });
        }

        const isExpired = latestOtp.expiresAt
            ? new Date() > new Date(latestOtp.expiresAt)
            : (Date.now() - new Date(latestOtp.createdAt).getTime()) > 10 * 60 * 1000;

        if (isExpired) {
            await Prisma.otp.deleteMany({
                where: { userId: user.id }
            });
            return res.status(400).json({
                message: "OTP has expired. Please request a new verification code."
            });
        }

        const isOtpValid = await bcrypt.compare(otp.toString(), latestOtp.otphash);
        if (!isOtpValid) {
            return res.status(400).json({
                message: "Invalid OTP code"
            });
        }

        const hashedpassword = await bcrypt.hash(newPassword, 10);

        await Prisma.user.update({
            where: {
                id: user.id
            },
            data: {
                hashedpassword,
                tokenVersion: {
                    increment: 1
                }
            }
        })

        await Prisma.otp.deleteMany({
            where: {
                userId: user.id
            }
        })

        return res.status(200).json({
            message: "New Password has been Updated successfully"
        })


    } catch (error) {
        console.error("Error in resetPasswordController: ", error);
        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
}

//setting password after invitation 
const setPasswordforInvited = async (req, res) => {
    try {
        const { token, password } = req.body ?? {}
        if (!token || !password) {
            return res.status(400).json({
                success: false,
                message: "Token and Password is required"
            })
        }
        if (typeof password !== "string" || password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters long"
            });
        }
        const inviteHashedToken = crypto.createHash("sha256").update(token).digest("hex");

        const invitedUser = await Prisma.user.findFirst({
            where: {
                inviteTokenHash: inviteHashedToken
            }
        })

        if (!invitedUser) {
            return res.status(404).json({
                success: false,
                message: "Invalid or already used invitation link"
            })
        }

        if (!invitedUser.inviteExpiresAt || invitedUser.inviteExpiresAt <= Date.now()) {
            return res.status(400).json({
                success: false,
                message: "Invitation link has expired, Please request new link"
            })
        }

        if (invitedUser.hashedpassword) {
            return res.status(409).json({
                success: false,
                message: "Your account has already been activated"
            })
        }

        const hashPasword = await bcrypt.hash(password, 10);

        const result = await Prisma.user.updateMany({
            where: {
                id: invitedUser.id,
                inviteTokenHash: inviteHashedToken,
                inviteExpiresAt: {
                    gt: new Date(),
                },
                hashedpassword: null
            },
            data: {
                hashedpassword: hashPasword,
                inviteTokenHash: null,
                inviteExpiresAt: null,
                verified: true,
                status: "ACTIVE",
                tokenVersion: {
                    increment: 1
                }
            }
        })

        if (result.count !== 1) {
            return res.status(400).json({
                success: false,
                message: "Invitation is invalid, expired, or already used.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Password set successfully. You can now log in.",
        });
    } catch (error) {
        console.error("Set password error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong while setting your password.",
        });
    }
}



const authController = {
    registerController,
    loginController,
    logoutController,
    getMeController,
    verifyEmailController,
    resendOtpController,
    forgetPasswordController,
    resetPasswordController,
    setPasswordforInvited
};

export default authController;