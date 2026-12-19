import { prisma as Prisma } from "../config/database.js";
import logAudit from "../config/logs.audit.js";

const menuItemSanitizer = (menuItem) => {
    if (!menuItem) return null;

    return {
        id: menuItem.id,
        name: menuItem.name,
        description: menuItem.description,
        price: menuItem.price,
        image: menuItem.image,
        category: menuItem.category ?? null,
        hotelId: menuItem.hotelId ?? null,
        ...(menuItem.hotel ? { hotel: menuItem.hotel } : {}),
        isVeg: menuItem.isVeg,
        isDeleted: menuItem.isDeleted,
        isAvailable: menuItem.isAvailable,
        newListing: Boolean(menuItem.newListing)
    };
};

const parsePositiveInt = (value) => {
    const num = Number(value);
    return Number.isInteger(num) && num > 0 ? num : null;
};

const menuItemInclude = {
    category: {
        select: {
            id: true,
            name: true
        }
    },
    hotel: {
        select: {
            id: true,
            name: true
        }
    }
};

const getUserHotelId = async (req) => {
    if (req.user?.hotelId) return req.user.hotelId;
    if (!req.user?.id) return null;
    const dbUser = await Prisma.user.findUnique({
        where: { id: req.user.id },
        select: { hotelId: true }
    });
    return dbUser?.hotelId ?? null;
};

const verifyMenuItemAccess = async (req, hotelId) => {
    if (!req.user?.id) {
        return { ok: false, status: 401, message: "Authentication required" };
    }
    if (req.user.role === "ADMIN") {
        const ownedHotel = await Prisma.hotel.findFirst({
            where: { id: hotelId, ownerId: req.user.id },
            select: { id: true }
        });
        if (!ownedHotel) {
            return { ok: false, status: 403, message: "You do not have access to this hotel's menu" };
        }
        return { ok: true };
    }
    const userHotelId = await getUserHotelId(req);
    if (!userHotelId || userHotelId !== hotelId) {
        return { ok: false, status: 403, message: "You do not have access to this hotel's menu" };
    }
    return { ok: true };
};

const getMenuItemId = (req) => {
    const id = Number(req.params.id);
    return Number.isInteger(id) && id > 0 ? id : null;
};

const createMenuItem = async (req, res) => {
    try {
        const { hotelId: rawHotelId, name, description, price, image, categoryId, isVeg, newListing } = req.body ?? {};

        let parsedHotelId = null;
        if (req.user?.role === "ADMIN") {
            parsedHotelId = parsePositiveInt(rawHotelId);
            if (!parsedHotelId) {
                return res.status(400).json({
                    success: false,
                    message: "A valid hotelId is required"
                });
            }
            const access = await verifyMenuItemAccess(req, parsedHotelId);
            if (!access.ok) {
                return res.status(access.status).json({
                    success: false,
                    message: access.message
                });
            }
        } else {
            const userHotelId = await getUserHotelId(req);
            if (!userHotelId) {
                return res.status(403).json({
                    success: false,
                    message: "No hotel assigned to this user"
                });
            }
            parsedHotelId = userHotelId;
        }

        if (
            typeof name !== "string" || !name.trim() ||
            typeof description !== "string" || !description.trim() ||
            !Number.isInteger(price) || price < 0 ||
            typeof image !== "string" || !image.trim() ||
            !Number.isInteger(categoryId) || categoryId <= 0 ||
            !["VEG", "NONVEG"].includes(isVeg)
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid hotelId, name, description, price, image, categoryId, and isVeg are required"
            });
        }

        if (newListing !== undefined && typeof newListing !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "newListing must be a boolean"
            });
        }

        const existingItem = await Prisma.menuItem.findUnique({
            where: {
                hotelId_name: {
                    hotelId: parsedHotelId,
                    name: name.trim()
                }
            }
        });

        if (existingItem) {
            return res.status(409).json({
                success: false,
                message: "A menu item with this name already exists in this hotel"
            });
        }

        const category = await Prisma.category.findUnique({
            where: {
                id_hotelId: {
                    id: categoryId,
                    hotelId: parsedHotelId
                }
            },
            select: { id: true }
        });

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Selected category does not exist in this hotel"
            });
        }

        const newMenuItem = await Prisma.menuItem.create({
            data: {
                name: name.trim(),
                description: description.trim(),
                price,
                image: image.trim(),
                isVeg,
                ...(newListing !== undefined ? { newListing } : {}),
                hotel: {
                    connect: { id: parsedHotelId }
                },
                category: {
                    connect: {
                        id_hotelId: {
                            id: categoryId,
                            hotelId: parsedHotelId
                        }
                    }
                }
            },
            include: menuItemInclude
        });

        await logAudit({
            req,
            action: "MENU_CREATED_SUCCESSFULLY",
            entityType: "MENU",
            entityId: String(newMenuItem.id),
            hotelId: parsedHotelId,
            metadata: { hotelId: parsedHotelId, menuItem: String(newMenuItem.id), menuPrice: newMenuItem.price, menuName: newMenuItem.name },
        });

        return res.status(201).json({
            success: true,
            message: "Menu item created successfully",
            menuItem: menuItemSanitizer(newMenuItem)
        });
    } catch (error) {
        console.error("Error creating menu item:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const deleteMenuItem = async (req, res) => {
    try {
        const id = getMenuItemId(req);
        if (!id) {
            return res.status(400).json({
                success: false,
                message: "A valid menu item ID is required"
            });
        }

        const menuItem = await Prisma.menuItem.findUnique({ where: { id } });
        if (!menuItem) {
            return res.status(404).json({
                success: false,
                message: "Menu item does not exist"
            });
        }

        const access = await verifyMenuItemAccess(req, menuItem.hotelId);
        if (!access.ok) {
            return res.status(access.status).json({
                success: false,
                message: access.message
            });
        }

        if (menuItem.isDeleted) {
            return res.status(409).json({
                success: false,
                message: "Menu item is already deleted"
            });
        }

        const deletedItem = await Prisma.menuItem.update({
            where: { id },
            data: { isDeleted: true },
            include: menuItemInclude
        });

        await logAudit({
            req,
            action: "MENU_ITEM_DELETED",
            entityType: "MENU",
            entityId: String(deletedItem.id),
            hotelId: deletedItem.hotelId,
            metadata: { hotelId: deletedItem.hotelId, menuItem: String(deletedItem.id), menuPrice: deletedItem.price, menuName: deletedItem.name },
        });

        return res.status(200).json({
            success: true,
            message: "Menu item deleted successfully",
            menuItem: menuItemSanitizer(deletedItem)
        });
    } catch (error) {
        console.error("Error deleting menu item:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const editMenuitem = async (req, res) => {
    try {
        const id = getMenuItemId(req);
        if (!id) {
            return res.status(400).json({
                success: false,
                message: "A valid menu item ID is required"
            });
        }

        const { price, description, image, newListing } = req.body ?? {};
        const dataToUpdate = {};

        if (price !== undefined) {
            if (!Number.isInteger(price) || price < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Price must be a non-negative integer"
                });
            }
            dataToUpdate.price = price;
        }

        if (description !== undefined) {
            if (typeof description !== "string" || !description.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Description must be a non-empty string"
                });
            }
            dataToUpdate.description = description.trim();
        }

        if (image !== undefined) {
            if (typeof image !== "string" || !image.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Image must be a non-empty string"
                });
            }
            dataToUpdate.image = image.trim();
        }

        if (newListing !== undefined) {
            if (typeof newListing !== "boolean") {
                return res.status(400).json({
                    success: false,
                    message: "newListing must be a boolean"
                });
            }
            dataToUpdate.newListing = newListing;
        }

        if (Object.keys(dataToUpdate).length === 0) {
            return res.status(400).json({
                success: false,
                message: "At least one editable field is required"
            });
        }

        const existingItem = await Prisma.menuItem.findUnique({ where: { id } });
        if (!existingItem || existingItem.isDeleted) {
            return res.status(404).json({
                success: false,
                message: "Menu item does not exist"
            });
        }

        const access = await verifyMenuItemAccess(req, existingItem.hotelId);
        if (!access.ok) {
            return res.status(access.status).json({
                success: false,
                message: access.message
            });
        }

        const updatedMenuItem = await Prisma.menuItem.update({
            where: { id },
            data: dataToUpdate,
            include: menuItemInclude
        });

        await logAudit({
            req,
            action: "MENU_ITEM_UPDATED",
            entityType: "MENU",
            entityId: String(updatedMenuItem.id),
            hotelId: updatedMenuItem.hotelId,
            metadata: { hotelId: updatedMenuItem.hotelId, menuItem: String(updatedMenuItem.id), menuPrice: updatedMenuItem.price, menuName: updatedMenuItem.name },
        });

        return res.status(200).json({
            success: true,
            message: "Menu item updated successfully",
            menuItem: menuItemSanitizer(updatedMenuItem)
        });
    } catch (error) {
        console.error("Error updating menu item:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const isAvailableToggle = async (req, res) => {
    try {
        const id = getMenuItemId(req);
        if (!id) {
            return res.status(400).json({
                success: false,
                message: "A valid menu item ID is required"
            });
        }

        const existingItem = await Prisma.menuItem.findUnique({ where: { id } });
        if (!existingItem || existingItem.isDeleted) {
            return res.status(404).json({
                success: false,
                message: "Menu item does not exist"
            });
        }

        const access = await verifyMenuItemAccess(req, existingItem.hotelId);
        if (!access.ok) {
            return res.status(access.status).json({
                success: false,
                message: access.message
            });
        }

        const updatedMenuItem = await Prisma.menuItem.update({
            where: { id },
            data: { isAvailable: !existingItem.isAvailable },
            include: menuItemInclude
        });

        await logAudit({
            req,
            action: "MENU_ITEM_AVAIBILITY_CHANGED",
            entityType: "MENU",
            entityId: String(updatedMenuItem.id),
            hotelId: updatedMenuItem.hotelId,
            metadata: { hotelId: updatedMenuItem.hotelId, menuItem: String(updatedMenuItem.id), menuPrice: updatedMenuItem.price, menuName: updatedMenuItem.name },
        });

        return res.status(200).json({
            success: true,
            message: `Menu item is now ${updatedMenuItem.isAvailable ? "available" : "unavailable"}`,
            menuItem: menuItemSanitizer(updatedMenuItem)
        });
    } catch (error) {
        console.error("Error toggling menu item availability:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const listMenuItems = async (req, res) => {
    try {
        if (!req.user?.id) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const rawHotelId = req.hotelId ?? req.params?.hotelId ?? req.query?.hotelId;
        const where = { isDeleted: false };

        if (req.user.role === "ADMIN") {
            where.hotel = { ownerId: req.user.id };

            if (rawHotelId !== undefined) {
                const parsedHotelId = parsePositiveInt(rawHotelId);
                if (!parsedHotelId) {
                    return res.status(400).json({
                        success: false,
                        message: "A valid hotelId is required"
                    });
                }
                where.hotelId = parsedHotelId;
            }
        } else {
            let userHotelId = req.user.hotelId;
            if (!userHotelId) {
                const dbUser = await Prisma.user.findUnique({
                    where: { id: req.user.id },
                    select: { hotelId: true }
                });
                userHotelId = dbUser?.hotelId ?? null;
            }

            if (!userHotelId) {
                return res.status(403).json({
                    success: false,
                    message: "No hotel assigned to this user"
                });
            }

            if (rawHotelId !== undefined) {
                const parsedHotelId = parsePositiveInt(rawHotelId);
                if (!parsedHotelId) {
                    return res.status(400).json({
                        success: false,
                        message: "A valid hotelId is required"
                    });
                }
                if (parsedHotelId !== userHotelId) {
                    return res.status(403).json({
                        success: false,
                        message: "You do not have access to this hotel"
                    });
                }
            }

            where.hotelId = userHotelId;
        }

        const items = await Prisma.menuItem.findMany({
            where,
            include: {
                ...menuItemInclude,
                hotel: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            },
            orderBy: [
                { hotelId: "asc" },
                { id: "desc" }
            ]
        });

        return res.status(200).json({
            success: true,
            message: "Menu items fetched successfully",
            count: items.length,
            menuItems: items.map(menuItemSanitizer)
        });
    } catch (error) {
        console.error("Error listing menu items:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const menuController = {
    listMenuItems,
    createMenuItem,
    deleteMenuItem,
    editMenuitem,
    isAvailableToggle
};

export default menuController;