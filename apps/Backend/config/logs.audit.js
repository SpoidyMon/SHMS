import { prisma as Prisma } from "../config/database.js";

export const logAudit = async ({ req, action, entityType, entityId, metadata }) => {
    try {
        await Prisma.auditlog.create({
            data:{
                actorId:req.user?.id ?? null,
                actorRole:req.user?.role ?? null,
                action,
                entityType,
                entityId:entityId ?? null,
                metadata:metadata ?? null,
                ip:req.ip
            }
        })

    } catch (error) {
        console.log("Audit log Failed ",error)
    }
}