import { prisma as Prisma } from "../config/database.js";

const parsePositiveInt = (value) => {
    const num = Number(value);
    return Number.isInteger(num) && num > 0 ? num : null;
};

const requireHotelAccess = async (req, res, next) => {
    try {
        if (!req.user?.id) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }

        const hotelId = parsePositiveInt(req.params?.hotelId);
        if (!hotelId) {
            return res.status(400).json({
                success: false,
                message: "A valid hotelId parameter is required",
            });
        }

        const hotel = await Prisma.hotel.findUnique({
            where: { id: hotelId },
            select: {
                id: true,
                name: true,
                ownerId: true,
                isActive: true,
                createdAt: true,
            },
        });

        if (!hotel) {
            return res.status(404).json({
                success: false,
                message: "Hotel does not exist",
            });
        }

        if (req.user.role === "ADMIN") {
            if (hotel.ownerId !== req.user.id) {
                return res.status(403).json({
                    success: false,
                    message: "You do not have access to this hotel",
                });
            }
        } else {
            const dbUser = await Prisma.user.findUnique({
                where: { id: req.user.id },
                select: { hotelId: true },
            });

            if (!dbUser?.hotelId || dbUser.hotelId !== hotelId) {
                return res.status(403).json({
                    success: false,
                    message: "You do not have access to this hotel",
                });
            }
        }

        req.hotel = hotel;
        req.hotelId = hotelId;
        next();
    } catch (error) {
        console.error("Hotel access check error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

export default requireHotelAccess;
