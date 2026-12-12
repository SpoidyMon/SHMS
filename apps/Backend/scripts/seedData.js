
import bcrypt from "bcryptjs"
import { prisma } from "../config/database"

const {
    ADMIN_USERNAME, ADMIN_EMAIL, ADMIN_MOBILE, ADMIN_PASSWORD,
    SUPERVISOR_USERNAME, SUPERVISOR_EMAIL, SUPERVISOR_MOBILE, SUPERVISOR_PASSWORD,
    MANAGER_USERNAME, MANAGER_EMAIL, MANAGER_MOBILE, MANAGER_PASSWORD,
    CHEF_USERNAME, CHEF_EMAIL, CHEF_MOBILE, CHEF_PASSWORD,
    WAITER_USERNAME, WAITER_EMAIL, WAITER_MOBILE, WAITER_PASSWORD,
} = process.env

const users = [
    {
        username: ADMIN_USERNAME,
        email: ADMIN_EMAIL,
        mobileNo: ADMIN_MOBILE,
        password: ADMIN_PASSWORD,
        role: "ADMIN",
    },
    {
        username: SUPERVISOR_USERNAME,
        email: SUPERVISOR_EMAIL,
        mobileNo: SUPERVISOR_MOBILE,
        password: SUPERVISOR_PASSWORD,
        role: "SUPERVISOR",
    },
    {
        username: MANAGER_USERNAME,
        email: MANAGER_EMAIL,
        mobileNo: MANAGER_MOBILE,
        password: MANAGER_PASSWORD,
        role: "MANAGER",
    },
    {
        username: CHEF_USERNAME,
        email: CHEF_EMAIL,
        mobileNo: CHEF_MOBILE,
        password: CHEF_PASSWORD,
        role: "CHEF",
    },
    {
        username: WAITER_USERNAME,
        email: WAITER_EMAIL,
        mobileNo: WAITER_MOBILE,
        password: WAITER_PASSWORD,
        role: "WAITER",
    },
]

async function main() {
    for (const user of users) {
        const { username, email, mobileNo, password, role } = user

        if (!username || !email || !mobileNo || !password) {
            throw new Error(`Missing environment variables for ${role}`)
        }

        const normalizedEmail = email.trim().toLowerCase()

        const existing = await prisma.user.findUnique({
            where: { email: normalizedEmail },
        })

        if (existing) {
            console.log(
                `User ${normalizedEmail} already exists (role: ${existing.role}). Skipping.`
            )
            continue
        }

        const hashedpassword = await bcrypt.hash(password, 10)

        const createdUser = await prisma.user.create({
            data: {
                username: username.trim(),
                email: normalizedEmail,
                mobileNo: mobileNo.trim(),
                role,
                hashedpassword,
                status: "ACTIVE",
                verified: true,
                isActive: true,
            },
        })

        console.log(`${role} created: ${createdUser.email}`)
    }

    console.log("All seed operations completed.")
}

main()
    .catch((err) => {
        console.error("Seed failed:", err.message)
        process.exitCode = 1
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
