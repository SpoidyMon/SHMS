import { prisma as Prisma } from "../config/database.js";

const VALID_ACTION_TYPES = new Set(["CREATE", "UPDATE", "DELETE", "ORDER", "AUTH", "OTHER"]);

export const inferAuditActionType = (action = "") => {
    const normalized = String(action).trim().toUpperCase();
    if (!normalized) return "OTHER";
    if (normalized.includes("ORDER")) return "ORDER";
    if (normalized.includes("DELETE") || normalized.includes("REMOVE")) return "DELETE";
    if (normalized.includes("CREATE") || normalized.includes("SEEDED")) return "CREATE";
    if (
        normalized.includes("UPDATE") ||
        normalized.includes("ACTIVATED") ||
        normalized.includes("DEACTIVATED") ||
        normalized.includes("REORDERED") ||
        normalized.includes("ROTATED") ||
        normalized.includes("CHANGED") ||
        normalized.includes("EDIT")
    ) {
        return "UPDATE";
    }
    if (
        normalized.includes("LOGIN") ||
        normalized.includes("LOGOUT") ||
        normalized.includes("AUTH") ||
        normalized.includes("INVITE") ||
        normalized.includes("PASSWORD") ||
        normalized.includes("OTP")
    ) {
        return "AUTH";
    }
    return "OTHER";
};

const logAudit = async ({ req, action, actionType, entityType, entityId, metadata, hotelId }) => {
    try {
        const normalizedType =
            typeof actionType === "string" && VALID_ACTION_TYPES.has(actionType.trim().toUpperCase())
                ? actionType.trim().toUpperCase()
                : inferAuditActionType(action);

        await Prisma.auditlog.create({
            data: {
                actorId: req?.user?.id ?? null,
                actorRole: req?.user?.role ?? null,
                action,
                actionType: normalizedType,
                entityType,
                entityId: entityId ?? null,
                hotelId: hotelId ?? req?.user?.hotelId ?? null,
                metadata: metadata ?? null,
                ip: req?.ip ?? null,
            },
        });
    } catch (error) {
        console.log("Audit log Failed ", error);
    }
};

export default logAudit;
