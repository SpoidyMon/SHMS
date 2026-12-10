import bcrypt from "bcryptjs"
import { prisma } from "../config/database"

const { ADMIN_USERNAME, ADMIN_EMAIL, ADMIN_MOBILE, ADMIN_PASSWORD } = process.env

async function main() {
    if (!ADMIN_USERNAME || !ADMIN_EMAIL || !ADMIN_MOBILE || !ADMIN_PASSWORD) {
        throw new Error("Set ADMIN_USERNAME, ADMIN_EMAIL, ADMIN_MOBILE and ADMIN_PASSWORD in .env")
    }

    const email = ADMIN_EMAIL.trim().toLowerCase()

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
        console.log(`User ${email} already exists (role: ${existing.role}). Nothing changed.`)
        return
    }

    const hashedpassword = await bcrypt.hash(ADMIN_PASSWORD, 10)

    const admin = await prisma.user.create({
        data: {
            username: ADMIN_USERNAME.trim(),
            email,
            mobileNo: ADMIN_MOBILE.trim(),
            role: "ADMIN",
            hashedpassword,
            status: "ACTIVE",
            verified: true,
            isActive: true,
        },
    })

    console.log(`Admin created: ${admin.email} (id ${admin.id})`)
}

main()
    .catch((err) => { console.error("Seed failed:", err.message); process.exitCode = 1 })
    .finally(() => prisma.$disconnect())