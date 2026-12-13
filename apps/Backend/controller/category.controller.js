import { prisma as Prisma } from "../config/database"
import logAudit from "../config/logs.audit"

const createCategory = async (req, res) => {
    try {
        const 
    } catch (error) {
        console.log("Error in creating in new Category :" + error)
        return res.status(404).json({
            success: false,
            message: "Failed to create a new category"
        })
    }
}