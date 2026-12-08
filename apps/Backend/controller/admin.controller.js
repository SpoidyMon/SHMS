import { prisma as Prisma } from "../config/database.js";
import { sendEmail } from "../Services/email.server.js";
import { staffInviteTemplate } from "../Utils/util.js";
import crypto from "crypto";
import config from "../config/config.js";
import logAudit from "../config/logs.audit.js"

const sanitizer = (user) => {
    if (!user) return null;
    return {
        id: user.id,
        username: user.username,
        email: user.email,
        mobileNo: user.mobileNo,
        role: user.role,
        verified: user.verified,
        createdAt: user.createdAt
    };
};

const createStaffMember = async (req, res) => {
    try {
        const { username, email, mobileNo, role } = req.body;
        if (!username || !email || !mobileNo || !role) {
            return res.status(400).json({
                message: "Username, email, mobileNo, and role are required"
            });
        }

        const existingUser = await Prisma.user.findUnique({
            where: { email }
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Staff with this email already exists"
            });
        }

        const token = crypto.randomBytes(32).toString("hex");
        const invitedUser = await Prisma.user.create({
            data: {
                username,
                email,
                mobileNo,
                role,
                createdById: req.user?.id || null,
                // temporary token for the link
                inviteTokenHash: crypto.createHash("sha256").update(token).digest("hex"),
                inviteExpiresAt: new Date(
                    Date.now() + 24 * 60 * 60 * 1000
                )
            }
        });
        const inviteLink = `${config.CLIENT_URL}/set-password?token=${token}`;
        const inviteHtml = staffInviteTemplate(inviteLink, role);

        await sendEmail(email, `Admin's Invitation as ${role}`, `Your Invite link is ${inviteLink}`, inviteHtml);

        await logAudit({
            req,
            action: "STAFF_CREATED_SUCCESSFULLY",
            entityType: "User",
            entityId: String(invitedUser.id),
            metadata: { UserID: String(invitedUser.id), username: invitedUser.username, email: invitedUser.email, role: invitedUser.role },
        });

        return res.status(201).json({
            message: "Invitation Send Successfully.",
            user: sanitizer(invitedUser)
        });
    } catch (error) {
        console.error("Error in createstaffMember: ", error);
        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
}

// resendInvitaionEmail does not validate missing email
const resendInvitaionEmail = async (req, res) => {
    try {
        const { username, email, role, mobileNo } = req.body

        const isUserExisting = await Prisma.user.findUnique({
            where: {
                email
            }
        })
        if (!isUserExisting) {
            return res.status(404).json({
                message: "User with this Email doesn't exist"
            })
        }

        //fully resgitered or not 
        if (isUserExisting.hashedpassword) {
            return res.status(400).json({
                message: "Staff member has already set their password.",
            });
        }

        if (isUserExisting.status === "ACTIVE") {
            return res.status(409).json({
                message: "Staff has already accepted the invited"
            })
        }

        //checking token expiration
        const istokenExpired = !isUserExisting.inviteExpiresAt || !isUserExisting.inviteTokenHash || isUserExisting.inviteExpiresAt <= Date.now()

        if (!istokenExpired) {
            return res.status(409).json({
                message: "Previous Token is still valid"
            })
        }

        //regenerating token 
        const token = crypto.randomBytes(32).toString("hex")
        const invitedUser = await Prisma.user.update({
            where: {
                email
            },
            data: {
                inviteTokenHash: crypto.createHash("sha256").update(token).digest("hex"),
                inviteExpiresAt: new Date(
                    Date.now() + 24 * 60 * 60 * 1000
                )
            }
        })

        const inviteLink = `${config.CLIENT_URL}/set-password?token=${token}`;
        const inviteRole = role || isUserExisting.role;
        const inviteHtml = staffInviteTemplate(inviteLink, inviteRole);

        await sendEmail(email, `Admin's Invitation as ${inviteRole}`, `Your Invite link is ${inviteLink}`, inviteHtml);

        return res.status(201).json({
            message: "Invitation Send Successfully.",
            user: sanitizer(invitedUser)
        });
    } catch (error) {
        console.error("Error in resendInvitationEmail: ", error);
        return res.status(500).json({
            message: "Internal Server Error"
        });
    }

}

const listallstaff = async (req, res) => {
    try {

        const staffList = await Prisma.user.findMany({
            where: {
                role: {
                    not: "ADMIN"
                },
                deletedAt: null
            },
            select: {
                id: true,
                username: true,
                email: true,
                mobileNo: true,
                role: true,
                status: true,
                isActive: true,
                verified: true,
                createdAt: true,
            },
            orderBy: {
                createdAt: "desc",
            },
        })
        return res.status(200).json({
            success: true,
            count: staffList.length,
            staffList,
        });
    } catch (error) {
        console.error("Get all staff error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch staff members.",
        });
    }
}

const deactivateUser = async (req, res) => {
    try {
        const { email, id } = req.body
        if (!email || !id) {
            return res.status(409).json({
                success: false,
                message: "Email and Id required"
            })
        }
        const isUserExisting = await Prisma.user.findUnique({
            where: {
                email,
            }
        })
        if (!isUserExisting) {
            return res.status(404).json({
                success: false,
                message: "User deleted or doesn't exist"
            })
        }

        if (isUserExisting.deactivatedAt) {
            return res.status(404).json({
                success: false,
                message: "User is already deactivated"
            })
        }

        const deactivatedUser = await Prisma.user.update({
            where: {
                id: Number(id)
            },
            data: {
                isActive: false,
                status: "DISABLED",
                deactivatedAt: new Date(),
                tokenVersion: {
                    increment: 1
                }
            }
        })

        await logAudit({
            req,
            action: deactivatedUser.isActive ? "STAFF_ACTIVATED" : "STAFF_DEACTIVATED",
            entityType: "User",
            entityId: String(deactivatedUser.id),
            metadata: { UserID: String(deactivatedUser.id), username: deactivatedUser.username, email: deactivatedUser.email, role: deactivatedUser.role },
        });

        return res.status(200).json({
            success: true,
            message: "User deactivated successfully",
            user: sanitizer(deactivatedUser)
        })
    } catch (error) {
        console.error("Deactivate staff error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to deactivate staff members.",
        });
    }

}

const deleteStaff = async (req, res) => {
    try {
        const { email, id } = req.body
        if (!email || !id) {
            return res.status(409).json({
                success: false,
                message: "Email and Id is required to delete the staff"
            })
        }

        const isUserExisting = await Prisma.user.findFirst({
            where: {
                id: Number(id),
                email
            }
        });
        if (!isUserExisting) {
            return res.status(404).json({
                success: false,
                message: "User With such credentials doesn't exist"
            });
        }
        if (isUserExisting.deletedAt) {
            return res.status(404).json({
                success: false,
                message: "User already has been deleted"
            });
        }

        const deletedStaff = await Prisma.user.update({
            where: {
                id: Number(id)
            },
            data: {
                deletedAt: new Date(),
                isActive: false,
                status: "DISABLED",
                tokenVersion: {
                    increment: 1
                }
            }
        });

        await logAudit({
            req,
            action: "STAFF_DELETED_SUCCESSFULLY",
            entityType: "User",
            entityId: String(deletedStaff.id),
            metadata: { UserID: String(deletedStaff.id), username: deletedStaff.username, email: deletedStaff.email, role: deletedStaff.role },
        });

        return res.status(200).json({
            success: true,
            message: 'User has been successfully deleted',
            user: sanitizer(deletedStaff)
        })

    } catch (error) {
        console.error("Delete staff error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to Delete staff member.",
        });

    }
}

const updateStaff = async (req, res) => {
    try {
        const id = req.params?.id ?? req.body?.id ?? req.query?.id;
        const parsedId = Number(id);
        if (!Number.isInteger(parsedId) || parsedId <= 0) {
            return res.status(400).json({
                success: false,
                message: "A valid staff ID is required"
            });
        }

        const { username, email, mobileNo, role } = req.body ?? {};
        const dataToUpdate = {};

        if (username !== undefined) {
            if (typeof username !== "string" || !username.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Username must be a non-empty string"
                });
            }
            dataToUpdate.username = username.trim();
        }

        if (email !== undefined) {
            if (typeof email !== "string" || !email.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Email must be a non-empty string"
                });
            }
            dataToUpdate.email = email.trim().toLowerCase();
        }

        if (mobileNo !== undefined) {
            if (typeof mobileNo !== "string" || !mobileNo.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Mobile number must be a non-empty string"
                });
            }
            dataToUpdate.mobileNo = mobileNo.trim();
        }

        if (role !== undefined) {
            if (typeof role !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "A valid staff role is required"
                });
            }
            const normalizedRole = role.trim().toUpperCase();
            if (!["SUPERVISOR", "MANAGER", "CHEF", "WAITER"].includes(normalizedRole)) {
                return res.status(400).json({
                    success: false,
                    message: "Role must be one of SUPERVISOR, MANAGER, CHEF, or WAITER"
                });
            }
            dataToUpdate.role = normalizedRole;
        }

        if (Object.keys(dataToUpdate).length === 0) {
            return res.status(400).json({
                success: false,
                message: "At least one editable field is required"
            });
        }

        const existingStaff = await Prisma.user.findFirst({
            where: {
                id: parsedId,
                deletedAt: null,
                role: {
                    not: "ADMIN"
                }
            }
        });
        if (!existingStaff) {
            return res.status(404).json({
                success: false,
                message: "Staff member does not exist"
            });
        }

        if (dataToUpdate.email) {
            const emailOwner = await Prisma.user.findUnique({
                where: { email: dataToUpdate.email }
            });
            if (emailOwner && emailOwner.id !== parsedId) {
                return res.status(409).json({
                    success: false,
                    message: "A staff member with this email already exists"
                });
            }
        }

        const updatedStaff = await Prisma.user.update({
            where: { id: parsedId },
            data: dataToUpdate
        });

        const changes = {};
        for (const key of Object.keys(dataToUpdate)) {
            if (existingStaff[key] !== updatedStaff[key]) {
                changes[key] = {
                    from: existingStaff[key],
                    to: updatedStaff[key]
                };
            }
        }

        if (Object.keys(changes).length > 0) {
            await logAudit({
                req,
                action: "STAFF_UPDATED",
                entityType: "User",
                entityId: String(updatedStaff.id),
                metadata: { changes }
            });
        }

        return res.status(200).json({
            success: true,
            message: "Staff member updated successfully",
            user: sanitizer(updatedStaff)
        });
    } catch (error) {
        console.error("Update staff error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update staff member"
        });
    }
};

const adminController = {
    createStaffMember,
    resendInvitaionEmail,
    listallstaff,
    deactivateUser,
    deleteStaff,
    updateStaff
}
export default adminController 