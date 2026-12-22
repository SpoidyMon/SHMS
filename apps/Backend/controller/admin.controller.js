import { prisma as Prisma } from "../config/database.js";
import { sendEmail } from "../Services/email.server.js";
import { staffInviteTemplate } from "../Utils/util.js";
import crypto from "crypto";
import config from "../config/config.js";
import logAudit from "../config/logs.audit.js"

const ALLOWED_STAFF_ROLES = ["SUPERVISOR", "MANAGER", "CHEF", "WAITER"];
const ALLOWED_AUDIT_ACTION_TYPES = ["CREATE", "UPDATE", "DELETE", "ORDER", "AUTH", "OTHER"];

const applyAuditQueryFilters = (query, where) => {
    if (typeof query?.entityType === "string" && query.entityType.trim()) {
        where.entityType = query.entityType.trim();
    }
    if (typeof query?.action === "string" && query.action.trim()) {
        where.action = query.action.trim();
    }
    if (typeof query?.actionType === "string" && query.actionType.trim()) {
        const normalizedActionType = query.actionType.trim().toUpperCase();
        if (!ALLOWED_AUDIT_ACTION_TYPES.includes(normalizedActionType)) {
            return { ok: false, message: `actionType must be one of ${ALLOWED_AUDIT_ACTION_TYPES.join(", ")}` };
        }
        where.actionType = normalizedActionType;
    }
    const actorId = parsePositiveInt(query?.actorId);
    if (actorId) {
        where.actorId = actorId;
    }
    return { ok: true };
};

const parsePositiveInt = (value) => {
    const num = Number(value);
    return Number.isInteger(num) && num > 0 ? num : null;
};

const normalizeEmail = (email) => (typeof email === "string" ? email.trim().toLowerCase() : "");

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


const getOwnerId = (req) => parsePositiveInt(req.user?.id);

const hotelSanitizer = (hotel) => {
    if (!hotel) return null;
    return {
        id: hotel.id,
        name: hotel.name,
        ownerId: hotel.ownerId,
        isActive: hotel.isActive,
        createdAt: hotel.createdAt,
        ...(hotel._count ? { counts: hotel._count } : {})
    };
};

const hotelStaffSanitizer = (user) => {
    if (!user) return null;
    return {
        id: user.id,
        username: user.username,
        email: user.email,
        mobileNo: user.mobileNo,
        role: user.role,
        status: user.status,
        isActive: user.isActive,
        verified: user.verified,
        hotelId: user.hotelId ?? null,
        createdAt: user.createdAt
    };
};

const findOwnedHotel = async (hotelId, ownerId) => {
    return Prisma.hotel.findFirst({
        where: {
            id: hotelId,
            ownerId
        }
    });
};

//hotel actions 
const createHotel = async (req, res) => {
    try {
         const ownerId = getOwnerId(req);
        const { name } = req.body ?? {};
        const trimmedName = typeof name === "string" ? name.trim() : "";

        if (!trimmedName || !ownerId) {
            return res.status(400).json({
                success: false,
                message: "Provide a valid hotel name and owner ID to create a new hotel"
            });
        }

        const hotelExist = await Prisma.hotel.findFirst({
            where: {
                ownerId,
                name: {
                    equals: trimmedName,
                    mode: "insensitive"
                }
            }
        });
        if (hotelExist) {
            return res.status(409).json({
                success: false,
                message: "Hotel with this name is already owned by you"
            });
        }

        const newHotel = await Prisma.hotel.create({
            data: {
                name: trimmedName,
                ownerId
            }
        });

        await logAudit({
            req,
            action: "HOTEL_CREATED",
            entityType: "Hotel",
            entityId: String(newHotel.id),
            hotelId: newHotel.id,
            metadata: { hotelId: newHotel.id, name: newHotel.name, ownerId }
        });

        return res.status(201).json({
            success: true,
            message: "New hotel is registered under your ID",
            hotel: hotelSanitizer(newHotel)
        });
    } catch (error) {
        console.error("Error in createHotel:", error);
        return res.status(500).json({
            success: false,
            message: "Failed in registering new hotel"
        });
    }
};

const getAllOwnedHotels = async (req, res) => {
    try {
        const ownerId = getOwnerId(req);

        if (!ownerId) {
            return res.status(400).json({
                success: false,
                message: "Valid owner ID is required"
            });
        }

        const ownedHotels = await Prisma.hotel.findMany({
            where: {
                ownerId
            },
            select: {
                id: true,
                name: true,
                ownerId: true,
                isActive: true,
                createdAt: true,
                _count: {
                    select: {
                        staff: { where: { deletedAt: null } },
                        categories: true,
                        menuItems: { where: { isDeleted: false } },
                        tables: true
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        return res.status(200).json({
            success: true,
            message: "Listed all owned hotels",
            count: ownedHotels.length,
            hotels: ownedHotels.map(hotelSanitizer)
        });
    } catch (error) {
        console.error("Error in getAllOwnedHotels:", error);
        return res.status(500).json({
            success: false,
            message: "Failed in getting all owned hotels"
        });
    }
};

const getHotelInfo = async (req, res) => {
    try {
        const parsedHotelId = req.hotelId ?? parsePositiveInt(req.params?.hotelId);
        if (!parsedHotelId) {
            return res.status(400).json({
                success: false,
                message: "Provide a valid hotelId"
            });
        }

        const searchedHotel = await Prisma.hotel.findUnique({
            where: { id: parsedHotelId },
            select: {
                id: true,
                name: true,
                ownerId: true,
                isActive: true,
                createdAt: true,
                _count: {
                    select: {
                        staff: { where: { deletedAt: null } },
                        categories: true,
                        menuItems: { where: { isDeleted: false } },
                        tables: true
                    }
                }
            }
        });

        if (!searchedHotel) {
            return res.status(404).json({
                success: false,
                message: "Unable to find the required hotel"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Got hotel info successfully",
            hotel: hotelSanitizer(searchedHotel)
        });
    } catch (error) {
        console.error("Error in getHotelInfo:", error);
        return res.status(500).json({
            success: false,
            message: "Error in getting the info of hotel"
        });
    }
};

const updateHotelInfo = async (req, res) => {
    try {
        const ownerId = getOwnerId(req);
        if (!ownerId) {
            return res.status(400).json({
                success: false,
                message: "A valid owner ID is required"
            });
        }

        const parsedHotelId = req.hotelId ?? parsePositiveInt(req.params?.hotelId);
        if (!parsedHotelId) {
            return res.status(400).json({
                success: false,
                message: "A valid hotelId is required"
            });
        }

        const { name, newName, isActive } = req.body ?? {};
        const rawName = name !== undefined ? name : newName;
        const dataToUpdate = {};

        if (rawName !== undefined) {
            if (typeof rawName !== "string" || !rawName.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Hotel name must be a non-empty string"
                });
            }
            dataToUpdate.name = rawName.trim();
        }

        if (isActive !== undefined) {
            if (typeof isActive !== "boolean") {
                return res.status(400).json({
                    success: false,
                    message: "isActive must be a boolean"
                });
            }
            dataToUpdate.isActive = isActive;
        }

        if (Object.keys(dataToUpdate).length === 0) {
            return res.status(400).json({
                success: false,
                message: "At least one editable field is required"
            });
        }

        const existingHotel = req.hotel ?? await findOwnedHotel(parsedHotelId, ownerId);
        if (!existingHotel) {
            return res.status(404).json({
                success: false,
                message: "Hotel does not exist"
            });
        }

        if (dataToUpdate.name) {
            const duplicateHotel = await Prisma.hotel.findFirst({
                where: {
                    ownerId,
                    id: { not: parsedHotelId },
                    name: {
                        equals: dataToUpdate.name,
                        mode: "insensitive"
                    }
                }
            });
            if (duplicateHotel) {
                return res.status(409).json({
                    success: false,
                    message: "You already own another hotel with this name"
                });
            }
        }

        const updatedHotel = await Prisma.hotel.update({
            where: {
                id: parsedHotelId
            },
            data: dataToUpdate
        });

        const changes = {};
        for (const key of Object.keys(dataToUpdate)) {
            if (existingHotel[key] !== updatedHotel[key]) {
                changes[key] = {
                    from: existingHotel[key],
                    to: updatedHotel[key]
                };
            }
        }

        if (Object.keys(changes).length > 0) {
            const action =
                changes.isActive && Object.keys(changes).length === 1
                    ? (updatedHotel.isActive ? "HOTEL_ACTIVATED" : "HOTEL_DEACTIVATED")
                    : "HOTEL_UPDATED";

            await logAudit({
                req,
                action,
                entityType: "Hotel",
                entityId: String(updatedHotel.id),
                hotelId: updatedHotel.id,
                metadata: { hotelId: updatedHotel.id, changes }
            });
        }

        return res.status(200).json({
            success: true,
            message: "Hotel updated successfully",
            hotel: hotelSanitizer(updatedHotel)
        });
    } catch (error) {
        console.error("Update hotel error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update hotel"
        });
    }
};

const listHotelStaff = async (req, res) => {
    try {
        const parsedHotelId = req.hotelId ?? parsePositiveInt(req.params?.hotelId);
        const ownerId = getOwnerId(req);
        if (!parsedHotelId || !ownerId) {
            return res.status(400).json({
                success: false,
                message: "Provide a valid hotel and owner ID"
            });
        }

        const hotelExist = req.hotel ?? await findOwnedHotel(parsedHotelId, ownerId);
        if (!hotelExist) {
            return res.status(404).json({
                success: false,
                message: "Hotel does not exist or is not owned by you"
            });
        }

        const staffList = await Prisma.user.findMany({
            where: {
                hotelId: parsedHotelId,
                deletedAt: null,
                role: {
                    not: "ADMIN"
                }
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
                hotelId: true,
                createdAt: true
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        return res.status(200).json({
            success: true,
            message: "Got all the staff list of the hotel",
            count: staffList.length,
            staffList
        });
    } catch (error) {
        console.error("Error in listHotelStaff:", error);
        return res.status(500).json({
            success: false,
            message: "Error in listing all staff of the hotel"
        });
    }
};

const createHotelStaff = async (req, res) => {
    try {
        const ownerId = getOwnerId(req);
        const parsedHotelId = req.hotelId ?? parsePositiveInt(req.params?.hotelId);
        if (!parsedHotelId || !ownerId) {
            return res.status(400).json({
                success: false,
                message: "Provide a valid hotel and owner ID"
            });
        }

        const hotelExist = req.hotel ?? await findOwnedHotel(parsedHotelId, ownerId);
        if (!hotelExist) {
            return res.status(404).json({
                success: false,
                message: "Hotel doesn't exist or not owned by you"
            });
        }
        if (!hotelExist.isActive) {
            return res.status(409).json({
                success: false,
                message: "Cannot add staff to a deactivated hotel"
            });
        }

        const { username, email, mobileNo, role } = req.body ?? {};
        const trimmedUsername = typeof username === "string" ? username.trim() : "";
        const normalizedEmail = normalizeEmail(email);
        const trimmedMobile = typeof mobileNo === "string" ? mobileNo.trim() : "";
        const normalizedRole = typeof role === "string" ? role.trim().toUpperCase() : "";

        if (!trimmedUsername || !normalizedEmail || !trimmedMobile || !normalizedRole) {
            return res.status(400).json({
                success: false,
                message: "Username, email, mobileNo, and role are required"
            });
        }

        if (normalizedRole === "ADMIN") {
            return res.status(403).json({
                success: false,
                message: "Cannot invite a user with ADMIN role"
            });
        }

        if (!ALLOWED_STAFF_ROLES.includes(normalizedRole)) {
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
                success: false,
                message: "Staff with this email already exists"
            });
        }

        const token = crypto.randomBytes(32).toString("hex");
        const invitedUser = await Prisma.user.create({
            data: {
                username: trimmedUsername,
                email: normalizedEmail,
                mobileNo: trimmedMobile,
                role: normalizedRole,
                hotelId: parsedHotelId,
                createdById: ownerId,
                inviteTokenHash: crypto.createHash("sha256").update(token).digest("hex"),
                inviteExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
            }
        });

        const inviteLink = `${config.CLIENT_URL}/set-password?token=${token}`;
        const inviteHtml = staffInviteTemplate(inviteLink, normalizedRole);

        try {
            await sendEmail(
                normalizedEmail,
                `Admin's Invitation as ${normalizedRole}`,
                `Your Invite link is ${inviteLink}`,
                inviteHtml
            );
        } catch (mailError) {
            await Prisma.user.delete({ where: { id: invitedUser.id } }).catch(() => { });
            throw mailError;
        }

        await logAudit({
            req,
            action: "HOTEL_STAFF_CREATED",
            entityType: "User",
            entityId: String(invitedUser.id),
            hotelId: parsedHotelId,
            metadata: {
                hotelId: parsedHotelId,
                UserID: String(invitedUser.id),
                username: invitedUser.username,
                email: invitedUser.email,
                role: invitedUser.role
            }
        });

        return res.status(201).json({
            success: true,
            message: "Invitation sent successfully",
            user: hotelStaffSanitizer(invitedUser)
        });
    } catch (error) {
        console.error("Error in createHotelStaff:", error);
        return res.status(500).json({
            success: false,
            message: "Failed in creating staff for the hotel"
        });
    }
};

const updateHotelStaff = async (req, res) => {
    try {
        const ownerId = getOwnerId(req);
        const parsedHotelId = req.hotelId ?? parsePositiveInt(req.params?.hotelId);
        const parsedStaffId = parsePositiveInt(req.params?.staffId);

        if (!ownerId || !parsedHotelId || !parsedStaffId) {
            return res.status(400).json({
                success: false,
                message: "Valid owner ID, hotel ID, and staff ID are required"
            });
        }

        const hotelExist = req.hotel ?? await findOwnedHotel(parsedHotelId, ownerId);
        if (!hotelExist) {
            return res.status(404).json({
                success: false,
                message: "Hotel does not exist or is not owned by you"
            });
        }

        const existingStaff = await Prisma.user.findFirst({
            where: {
                id: parsedStaffId,
                hotelId: parsedHotelId,
                deletedAt: null,
                role: {
                    not: "ADMIN"
                }
            }
        });
        if (!existingStaff) {
            return res.status(404).json({
                success: false,
                message: "Staff member does not exist in this hotel"
            });
        }

        const { username, email, mobileNo, role, isActive } = req.body ?? {};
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
            const normalizedEmail = normalizeEmail(email);
            if (!normalizedEmail) {
                return res.status(400).json({
                    success: false,
                    message: "Email must be a non-empty string"
                });
            }
            dataToUpdate.email = normalizedEmail;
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
            if (!ALLOWED_STAFF_ROLES.includes(normalizedRole)) {
                return res.status(400).json({
                    success: false,
                    message: "Role must be one of SUPERVISOR, MANAGER, CHEF, or WAITER"
                });
            }
            dataToUpdate.role = normalizedRole;
        }

        if (isActive !== undefined) {
            if (typeof isActive !== "boolean") {
                return res.status(400).json({
                    success: false,
                    message: "isActive must be a boolean"
                });
            }
            dataToUpdate.isActive = isActive;
            if (!isActive) {
                dataToUpdate.status = "DISABLED";
                dataToUpdate.deactivatedAt = new Date();
                dataToUpdate.tokenVersion = { increment: 1 };
            } else {
                dataToUpdate.status = existingStaff.hashedpassword ? "ACTIVE" : "INVITED";
                dataToUpdate.deactivatedAt = null;
            }
        }

        if (Object.keys(dataToUpdate).length === 0) {
            return res.status(400).json({
                success: false,
                message: "At least one editable field is required"
            });
        }

        if (dataToUpdate.email) {
            const emailOwner = await Prisma.user.findUnique({
                where: { email: dataToUpdate.email }
            });
            if (emailOwner && emailOwner.id !== parsedStaffId) {
                return res.status(409).json({
                    success: false,
                    message: "A staff member with this email already exists"
                });
            }
        }

        const updatedStaff = await Prisma.user.update({
            where: { id: parsedStaffId },
            data: dataToUpdate
        });

        const trackedFields = ["username", "email", "mobileNo", "role", "isActive", "status"];
        const changes = {};
        for (const key of trackedFields) {
            if (dataToUpdate[key] !== undefined && existingStaff[key] !== updatedStaff[key]) {
                changes[key] = {
                    from: existingStaff[key],
                    to: updatedStaff[key]
                };
            }
        }

        if (Object.keys(changes).length > 0) {
            let action = "HOTEL_STAFF_UPDATED";
            if (changes.isActive && Object.keys(changes).every((k) => k === "isActive" || k === "status")) {
                action = updatedStaff.isActive ? "HOTEL_STAFF_ACTIVATED" : "HOTEL_STAFF_DEACTIVATED";
            }

            await logAudit({
                req,
                action,
                entityType: "User",
                entityId: String(updatedStaff.id),
                hotelId: parsedHotelId,
                metadata: { hotelId: parsedHotelId, changes }
            });
        }

        return res.status(200).json({
            success: true,
            message: "Hotel staff member updated successfully",
            user: hotelStaffSanitizer(updatedStaff)
        });
    } catch (error) {
        console.error("Update hotel staff error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update hotel staff member"
        });
    }
};

const deactivateHotelStaff = async (req, res) => {
    try {
        const ownerId = getOwnerId(req);
        const parsedHotelId = req.hotelId ?? parsePositiveInt(req.params?.hotelId);
        const parsedStaffId = parsePositiveInt(req.params?.staffId);

        if (!ownerId || !parsedHotelId || !parsedStaffId) {
            return res.status(400).json({
                success: false,
                message: "Valid owner ID, hotel ID, and staff ID are required"
            });
        }

        const hotelExist = req.hotel ?? await findOwnedHotel(parsedHotelId, ownerId);
        if (!hotelExist) {
            return res.status(404).json({
                success: false,
                message: "Hotel does not exist or is not owned by you"
            });
        }

        const existingStaff = await Prisma.user.findFirst({
            where: {
                id: parsedStaffId,
                hotelId: parsedHotelId,
                deletedAt: null
            }
        });
        if (!existingStaff) {
            return res.status(404).json({
                success: false,
                message: "Staff member deleted or doesn't exist in this hotel"
            });
        }

        if (existingStaff.role === "ADMIN") {
            return res.status(403).json({
                success: false,
                message: "Cannot deactivate an ADMIN account"
            });
        }

        if (existingStaff.deactivatedAt || existingStaff.status === "DISABLED" || !existingStaff.isActive) {
            return res.status(409).json({
                success: false,
                message: "User is already deactivated"
            });
        }

        const deactivatedUser = await Prisma.user.update({
            where: {
                id: parsedStaffId
            },
            data: {
                isActive: false,
                status: "DISABLED",
                deactivatedAt: new Date(),
                tokenVersion: {
                    increment: 1
                }
            }
        });

        await logAudit({
            req,
            action: "HOTEL_STAFF_DEACTIVATED",
            entityType: "User",
            entityId: String(deactivatedUser.id),
            hotelId: parsedHotelId,
            metadata: {
                hotelId: parsedHotelId,
                UserID: String(deactivatedUser.id),
                username: deactivatedUser.username,
                email: deactivatedUser.email,
                role: deactivatedUser.role
            }
        });

        return res.status(200).json({
            success: true,
            message: "Hotel staff deactivated successfully",
            user: hotelStaffSanitizer(deactivatedUser)
        });
    } catch (error) {
        console.error("Deactivate hotel staff error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to deactivate hotel staff member"
        });
    }
};

const deleteHotelStaff = async (req, res) => {
    try {
        const ownerId = getOwnerId(req);
        const parsedHotelId = req.hotelId ?? parsePositiveInt(req.params?.hotelId);
        const parsedStaffId = parsePositiveInt(req.params?.staffId);

        if (!ownerId || !parsedHotelId || !parsedStaffId) {
            return res.status(400).json({
                success: false,
                message: "Valid owner ID, hotel ID, and staff ID are required"
            });
        }

        const hotelExist = req.hotel ?? await findOwnedHotel(parsedHotelId, ownerId);
        if (!hotelExist) {
            return res.status(404).json({
                success: false,
                message: "Hotel does not exist or is not owned by you"
            });
        }

        const existingStaff = await Prisma.user.findFirst({
            where: {
                id: parsedStaffId,
                hotelId: parsedHotelId
            }
        });
        if (!existingStaff) {
            return res.status(404).json({
                success: false,
                message: "Staff member does not exist in this hotel"
            });
        }

        if (existingStaff.role === "ADMIN") {
            return res.status(403).json({
                success: false,
                message: "Cannot delete an ADMIN account"
            });
        }

        if (existingStaff.deletedAt) {
            return res.status(409).json({
                success: false,
                message: "User has already been deleted"
            });
        }

        const deletedStaff = await Prisma.user.update({
            where: {
                id: parsedStaffId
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
            action: "HOTEL_STAFF_DELETED",
            entityType: "User",
            entityId: String(deletedStaff.id),
            hotelId: parsedHotelId,
            metadata: {
                hotelId: parsedHotelId,
                UserID: String(deletedStaff.id),
                username: deletedStaff.username,
                email: deletedStaff.email,
                role: deletedStaff.role
            }
        });

        return res.status(200).json({
            success: true,
            message: "Hotel staff deleted successfully",
            user: hotelStaffSanitizer(deletedStaff)
        });
    } catch (error) {
        console.error("Delete hotel staff error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to delete hotel staff member"
        });
    }
};

const getHotelAuditLogs = async (req, res) => {
    try {
        const ownerId = getOwnerId(req);
        const parsedHotelId = req.hotelId ?? parsePositiveInt(req.params?.hotelId);

        if (!ownerId || !parsedHotelId) {
            return res.status(400).json({
                success: false,
                message: "Valid owner ID and hotel ID are required"
            });
        }

        const hotelExist = req.hotel ?? await findOwnedHotel(parsedHotelId, ownerId);
        if (!hotelExist) {
            return res.status(404).json({
                success: false,
                message: "Hotel does not exist or is not owned by you"
            });
        }

        const page = parsePositiveInt(req.query?.page) || 1;
        const rawLimit = parsePositiveInt(req.query?.limit) || 50;
        const limit = Math.min(rawLimit, 100);
        const skip = (page - 1) * limit;

        const where = {
            hotelId: parsedHotelId
        };
        const filterCheck = applyAuditQueryFilters(req.query, where);
        if (!filterCheck.ok) {
            return res.status(400).json({
                success: false,
                message: filterCheck.message
            });
        }

        const [total, logs] = await Promise.all([
            Prisma.auditlog.count({ where }),
            Prisma.auditlog.findMany({
                where,
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
                include: {
                    actor: {
                        select: {
                            id: true,
                            username: true,
                            email: true,
                            role: true
                        }
                    }
                }
            })
        ]);

        return res.status(200).json({
            success: true,
            page,
            limit,
            total,
            logs
        });
    } catch (error) {
        console.error("Get hotel audit logs error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch hotel audit logs"
        });
    }
};


const getOwnerHotelAuditLogs = async (req, res) => {
    try {
        const ownerId = getOwnerId(req);
        if (!ownerId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        if (req.params?.ownerId !== undefined) {
            const paramOwnerId = parsePositiveInt(req.params.ownerId);
            if (!paramOwnerId) {
                return res.status(400).json({
                    success: false,
                    message: "A valid owner ID is required"
                });
            }
            if (paramOwnerId !== ownerId) {
                return res.status(403).json({
                    success: false,
                    message: "You do not have access to another owner's audit logs"
                });
            }
        }

        const page = parsePositiveInt(req.query?.page) || 1;
        const rawLimit = parsePositiveInt(req.query?.limit) || 50;
        const limit = Math.min(rawLimit, 100);
        const skip = (page - 1) * limit;

        const where = {
            hotel: {
                ownerId
            }
        };

        const filterHotelId = parsePositiveInt(req.query?.hotelId);
        if (filterHotelId) {
            where.hotelId = filterHotelId;
        }
        const filterCheck = applyAuditQueryFilters(req.query, where);
        if (!filterCheck.ok) {
            return res.status(400).json({
                success: false,
                message: filterCheck.message
            });
        }

        const [total, logs] = await Promise.all([
            Prisma.auditlog.count({ where }),
            Prisma.auditlog.findMany({
                where,
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
                include: {
                    actor: {
                        select: {
                            id: true,
                            username: true,
                            email: true,
                            role: true
                        }
                    },
                    hotel: {
                        select: {
                            id: true,
                            name: true
                        }
                    }
                }
            })
        ]);

        return res.status(200).json({
            success: true,
            ownerId,
            page,
            limit,
            total,
            logs
        });
    } catch (error) {
        console.error("Get owner hotel audit logs error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch audit logs for owned hotels"
        });
    }
};


//staff actions 

const createStaffMember = async (req, res) => {
    try {
        const { username, email, mobileNo, role } = req.body ?? {};
        const trimmedUsername = typeof username === "string" ? username.trim() : "";
        const normalizedEmail = normalizeEmail(email);
        const trimmedMobile = typeof mobileNo === "string" ? mobileNo.trim() : "";
        const normalizedRole = typeof role === "string" ? role.trim().toUpperCase() : "";

        if (!trimmedUsername || !normalizedEmail || !trimmedMobile || !normalizedRole) {
            return res.status(400).json({
                success: false,
                message: "Username, email, mobileNo, and role are required"
            });
        }

        if (normalizedRole === "ADMIN") {
            return res.status(403).json({
                success: false,
                message: "Cannot invite a user with ADMIN role"
            });
        }

        if (!ALLOWED_STAFF_ROLES.includes(normalizedRole)) {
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
                success: false,
                message: "Staff with this email already exists"
            });
        }

        const token = crypto.randomBytes(32).toString("hex");
        const invitedUser = await Prisma.user.create({
            data: {
                username: trimmedUsername,
                email: normalizedEmail,
                mobileNo: trimmedMobile,
                role: normalizedRole,
                createdById: req.user?.id || null,
                inviteTokenHash: crypto.createHash("sha256").update(token).digest("hex"),
                inviteExpiresAt: new Date(
                    Date.now() + 24 * 60 * 60 * 1000
                )
            }
        });
        const inviteLink = `${config.CLIENT_URL}/set-password?token=${token}`;
        const inviteHtml = staffInviteTemplate(inviteLink, normalizedRole);

        try {
            await sendEmail(normalizedEmail, `Admin's Invitation as ${normalizedRole}`, `Your Invite link is ${inviteLink}`, inviteHtml);
        } catch (mailError) {
            // Roll back unactivated user so failed email delivery doesn't leave a blocked email for 24h
            await Prisma.user.delete({ where: { id: invitedUser.id } }).catch(() => { });
            throw mailError;
        }

        await logAudit({
            req,
            action: "STAFF_CREATED_SUCCESSFULLY",
            entityType: "User",
            entityId: String(invitedUser.id),
            metadata: { UserID: String(invitedUser.id), username: invitedUser.username, email: invitedUser.email, role: invitedUser.role },
        });

        return res.status(201).json({
            success: true,
            message: "Invitation Send Successfully.",
            user: sanitizer(invitedUser)
        });
    } catch (error) {
        console.error("Error in createstaffMember: ", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
}

const resendInvitaionEmail = async (req, res) => {
    try {
        const normalizedEmail = normalizeEmail(req.body?.email);
        if (!normalizedEmail) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }

        const isUserExisting = await Prisma.user.findUnique({
            where: {
                email: normalizedEmail
            }
        })
        if (!isUserExisting || isUserExisting.deletedAt) {
            return res.status(404).json({
                success: false,
                message: "User with this Email doesn't exist"
            })
        }

        if (isUserExisting.status === "DISABLED" || !isUserExisting.isActive) {
            return res.status(409).json({
                success: false,
                message: "Cannot resend invite to a disabled staff member"
            });
        }

        //fully resgitered or not 
        if (isUserExisting.hashedpassword) {
            return res.status(400).json({
                success: false,
                message: "Staff member has already set their password.",
            });
        }

        if (isUserExisting.status === "ACTIVE") {
            return res.status(409).json({
                success: false,
                message: "Staff has already accepted the invite"
            })
        }

        //checking token expiration
        const istokenExpired = !isUserExisting.inviteExpiresAt || !isUserExisting.inviteTokenHash || isUserExisting.inviteExpiresAt <= Date.now()

        if (!istokenExpired) {
            return res.status(409).json({
                success: false,
                message: "Previous Token is still valid"
            })
        }

        //regenerating token 
        const token = crypto.randomBytes(32).toString("hex")
        const invitedUser = await Prisma.user.update({
            where: {
                email: normalizedEmail
            },
            data: {
                inviteTokenHash: crypto.createHash("sha256").update(token).digest("hex"),
                inviteExpiresAt: new Date(
                    Date.now() + 24 * 60 * 60 * 1000
                )
            }
        })

        const inviteLink = `${config.CLIENT_URL}/set-password?token=${token}`;
        const inviteRole = isUserExisting.role;
        const inviteHtml = staffInviteTemplate(inviteLink, inviteRole);

        await sendEmail(normalizedEmail, `Admin's Invitation as ${inviteRole}`, `Your Invite link is ${inviteLink}`, inviteHtml);

        await logAudit({
            req,
            action: "STAFF_INVITE_RESENT",
            entityType: "User",
            entityId: String(invitedUser.id),
            metadata: { UserID: String(invitedUser.id), email: invitedUser.email, role: inviteRole },
        });

        return res.status(200).json({
            success: true,
            message: "Invitation Send Successfully.",
            user: sanitizer(invitedUser)
        });
    } catch (error) {
        console.error("Error in resendInvitationEmail: ", error);
        return res.status(500).json({
            success: false,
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
        const normalizedEmail = normalizeEmail(req.body?.email);
        const parsedId = parsePositiveInt(req.body?.id);

        if (!normalizedEmail || !parsedId) {
            return res.status(400).json({
                success: false,
                message: "Valid email and positive integer id are required"
            })
        }

        const isUserExisting = await Prisma.user.findFirst({
            where: {
                id: parsedId,
                email: normalizedEmail,
                deletedAt: null,
            }
        })
        if (!isUserExisting) {
            return res.status(404).json({
                success: false,
                message: "User deleted or doesn't exist"
            })
        }

        if (isUserExisting.role === "ADMIN") {
            return res.status(403).json({
                success: false,
                message: "Cannot deactivate an ADMIN account"
            });
        }

        if (isUserExisting.deactivatedAt || isUserExisting.status === "DISABLED" || !isUserExisting.isActive) {
            return res.status(409).json({
                success: false,
                message: "User is already deactivated"
            })
        }

        const deactivatedUser = await Prisma.user.update({
            where: {
                id: parsedId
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
        const normalizedEmail = normalizeEmail(req.body?.email);
        const parsedId = parsePositiveInt(req.body?.id);

        if (!normalizedEmail || !parsedId) {
            return res.status(400).json({
                success: false,
                message: "Valid email and positive integer id are required to delete the staff"
            })
        }

        const isUserExisting = await Prisma.user.findFirst({
            where: {
                id: parsedId,
                email: normalizedEmail
            }
        });
        if (!isUserExisting) {
            return res.status(404).json({
                success: false,
                message: "User With such credentials doesn't exist"
            });
        }
        if (isUserExisting.role === "ADMIN") {
            return res.status(403).json({
                success: false,
                message: "Cannot delete an ADMIN account"
            });
        }
        if (isUserExisting.deletedAt) {
            return res.status(409).json({
                success: false,
                message: "User already has been deleted"
            });
        }

        const deletedStaff = await Prisma.user.update({
            where: {
                id: parsedId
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
        const parsedId = parsePositiveInt(id);
        if (!parsedId) {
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
            const normalizedEmail = normalizeEmail(email);
            if (!normalizedEmail) {
                return res.status(400).json({
                    success: false,
                    message: "Email must be a non-empty string"
                });
            }
            dataToUpdate.email = normalizedEmail;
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
            if (!ALLOWED_STAFF_ROLES.includes(normalizedRole)) {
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

//examination remained
const getAuditLogs = async (req, res) => {
    try {
        const page = parsePositiveInt(req.query?.page) || 1;
        const rawLimit = parsePositiveInt(req.query?.limit) || 50;
        const limit = Math.min(rawLimit, 100);
        const skip = (page - 1) * limit;

        const where = {};
        const filterCheck = applyAuditQueryFilters(req.query, where);
        if (!filterCheck.ok) {
            return res.status(400).json({
                success: false,
                message: filterCheck.message
            });
        }

        const [total, logs] = await Promise.all([
            Prisma.auditlog.count({ where }),
            Prisma.auditlog.findMany({
                where,
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
                include: {
                    actor: {
                        select: {
                            id: true,
                            username: true,
                            email: true,
                            role: true,
                        },
                    },
                },
            }),
        ]);

        return res.status(200).json({
            success: true,
            page,
            limit,
            total,
            logs,
        });
    } catch (error) {
        console.error("Get audit logs error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch audit logs",
        });
    }
};

const adminController = {
    createHotel,
    getAllOwnedHotels,
    getHotelInfo,
    updateHotelInfo,
    listHotelStaff,
    createHotelStaff,
    updateHotelStaff,
    deactivateHotelStaff,
    deleteHotelStaff,
    getHotelAuditLogs,
    getOwnerHotelAuditLogs,
    createStaffMember,
    resendInvitaionEmail,
    listallstaff,
    deactivateUser,
    deleteStaff,
    updateStaff,
    getAuditLogs
}
export default adminController 