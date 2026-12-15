// prisma/seed.js  (ESM; safe to re-run)
// Seeds: user, Hotel, Category, MenuItem, Table, Auditlog, otp
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt"; // use the same library your login uses
import crypto from "node:crypto";

const prisma = new PrismaClient();

const PASSWORD = process.env.SEED_PASSWORD || "Password@123";
const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || "admin@seed.local";

const sha256 = (v) => crypto.createHash("sha256").update(v).digest("hex");
const rupees = (r) => r * 100; // prices are stored in paise
const DAY = 24 * 60 * 60 * 1000;

const HOTELS = [
    { key: "h1", name: "Spice Garden" },
    { key: "h2", name: "Coastal Bites" }, // second hotel to test data isolation
];

// [name, description, price in rupees, veg/nonveg]
const MENU = {
    Starters: [
        ["Paneer Tikka", "Char-grilled cottage cheese", 220, "VEG"],
        ["Chicken 65", "Spicy fried chicken", 260, "NONVEG"],
    ],
    "Main Course": [
        ["Dal Makhani", "Slow-cooked black lentils", 240, "VEG"],
        ["Butter Chicken", "Tomato and butter gravy", 340, "NONVEG"],
    ],
    Drinks: [
        ["Masala Chaas", "Spiced buttermilk", 60, "VEG"],
        ["Fresh Lime Soda", "Sweet or salted", 80, "VEG"],
    ],
    Desserts: [["Gulab Jamun", "Two pieces, served warm", 90, "VEG"]],
};

const NEW_DISHES = {
    h1: {
        category: "Starters",
        name: "Tandoori Mushroom",
        description: "Smoky spiced mushrooms roasted in clay oven",
        price: 210,
        isVeg: "VEG",
    },
    h2: {
        category: "Main Course",
        name: "Prawn Ghee Roast",
        description: "Coastal spiced prawns roasted in clarified butter",
        price: 380,
        isVeg: "NONVEG",
    },
};

async function upsertUser(email, data) {
    // update: {} never overwrites an existing account
    return prisma.user.upsert({ where: { email }, update: {}, create: { email, ...data } });
}

async function main() {
    if (process.env.NODE_ENV === "production") {
        throw new Error("Refusing to seed demo data in production");
    }

    const hashedpassword = await bcrypt.hash(PASSWORD, 10);
    const active = { hashedpassword, status: "ACTIVE", verified: true, mobileNo: "9000000000" };

    const admin = await upsertUser(ADMIN_EMAIL, { ...active, username: "Admin", role: "ADMIN" });

    for (const h of HOTELS) {
        const hotel =
            (await prisma.hotel.findFirst({ where: { name: h.name, ownerId: admin.id } })) ??
            (await prisma.hotel.create({ data: { name: h.name, ownerId: admin.id } }));
        const hotelId = hotel.id;
        const staffBase = { hotelId, createdById: admin.id };

        // Active staff, one per role
        for (const role of ["SUPERVISOR", "MANAGER", "CHEF", "WAITER"]) {
            await upsertUser(`${role.toLowerCase()}.${h.key}@seed.local`, {
                ...active,
                ...staffBase,
                role,
                username: `${role} ${h.key}`,
            });
        }

        // One invited (not yet activated) user to test the set-password flow
        const invited = await upsertUser(`invited.${h.key}@seed.local`, {
            ...staffBase,
            username: `Invited ${h.key}`,
            mobileNo: "9000000001",
            role: "WAITER",
            status: "INVITED",
            inviteTokenHash: sha256(`demo-invite-${h.key}`), // match your invite hashing
            inviteExpiresAt: new Date(Date.now() + 7 * DAY),
        });

        if (!(await prisma.otp.findFirst({ where: { userId: invited.id } }))) {
            await prisma.otp.create({
                data: {
                    userId: invited.id,
                    otphash: await bcrypt.hash("123456", 10), // match your OTP hashing
                    expiresAt: new Date(Date.now() + DAY),
                },
            });
        }

        let displayOrder = 1;
        for (const [categoryName, items] of Object.entries(MENU)) {
            const category = await prisma.category.upsert({
                where: { hotelId_name: { hotelId, name: categoryName } },
                update: {},
                create: { hotelId, name: categoryName, displayOrder },
            });
            displayOrder += 1;

            for (const [name, description, price, isVeg] of items) {
                await prisma.menuItem.upsert({
                    where: { hotelId_name: { hotelId, name } },
                    update: {},
                    create: {
                        hotelId,
                        categoryId: category.id,
                        name,
                        description,
                        price: rupees(price),
                        isVeg,
                        image: "https://placehold.co/600x400",
                    },
                });
            }
        }

        // An empty, inactive category to test delete and filtering
        await prisma.category.upsert({
            where: { hotelId_name: { hotelId, name: "Seasonal" } },
            update: {},
            create: { hotelId, name: "Seasonal", displayOrder, isActive: false },
        });

        const newDish = NEW_DISHES[h.key];
        if (newDish) {
            const dishCategory = await prisma.category.findUnique({
                where: { hotelId_name: { hotelId, name: newDish.category } },
            });
            if (dishCategory) {
                await prisma.menuItem.upsert({
                    where: { hotelId_name: { hotelId, name: newDish.name } },
                    update: { newListing: true },
                    create: {
                        hotelId,
                        categoryId: dishCategory.id,
                        name: newDish.name,
                        description: newDish.description,
                        price: rupees(newDish.price),
                        isVeg: newDish.isVeg,
                        newListing: true,
                        image: "https://placehold.co/600x400",
                    },
                });
            }
        }

        for (let number = 1; number <= 6; number++) {
            await prisma.table.upsert({
                where: { hotelId_number: { hotelId, number } },
                update: {},
                create: {
                    hotelId,
                    number,
                    capacity: number <= 4 ? 4 : 6,
                    qrToken: crypto.randomBytes(24).toString("base64url"),
                },
            });
        }

        const auditId = `seed-audit-${h.key}`;
        await prisma.auditlog.upsert({
            where: { id: auditId },
            update: {},
            create: {
                id: auditId,
                hotelId,
                actorId: admin.id,
                actorRole: "ADMIN",
                action: "HOTEL_SEEDED",
                entityType: "Hotel",
                entityId: String(hotelId),
                metadata: { source: "seed" },
            },
        });
    }

    console.log(`Seed complete. Admin: ${ADMIN_EMAIL}`);
}

main()
    .catch((error) => {
        console.log("Seed failed:", error);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());