import { prisma as Prisma } from "../config/database.js";
import logAudit from "../config/logs.audit.js";

const parsePositiveInt = (value) => {
    const num = Number(value);
    return Number.isInteger(num) && num > 0 ? num : null;
};

const categorySanitizer = (category) => {
    if (!category) return null;
    return {
        id: category.id,
        name: category.name,
        displayOrder: category.displayOrder,
        isActive: category.isActive,
        hotelId: category.hotelId,
        createdAt: category.createdAt,
        updatedAt: category.updatedAt,
        ...(category._count ? { itemCount: category._count.menuItems } : {}),
    };
};

const handlePrismaError = (error, res, fallbackMessage) => {
    if (error?.code === "P2002") {
        return res.status(409).json({
            success: false,
            message: "A category with this name already exists in this hotel",
        });
    }
    if (error?.code === "P2025") {
        return res.status(404).json({
            success: false,
            message: "Category not found",
        });
    }
    if (error?.code === "P2003") {
        return res.status(409).json({
            success: false,
            message: "Cannot delete category because menu items still reference it. Deactivate it instead.",
        });
    }
    return res.status(500).json({
        success: false,
        message: fallbackMessage,
    });
};

const createCategory = async (req, res) => {
    try {
        const hotelId = req.hotelId;
        const { name } = req.body ?? {};
        const trimmedName = typeof name === "string" ? name.trim() : "";

        if (!trimmedName) {
            return res.status(400).json({
                success: false,
                message: "A valid category name is required",
            });
        }

        const duplicate = await Prisma.category.findFirst({
            where: {
                hotelId,
                name: {
                    equals: trimmedName,
                    mode: "insensitive",
                },
            },
        });
        if (duplicate) {
            return res.status(409).json({
                success: false,
                message: "A category with this name already exists in this hotel",
            });
        }

        const newCategory = await Prisma.$transaction(async (tx) => {
            const agg = await tx.category.aggregate({
                where: { hotelId },
                _max: { displayOrder: true },
            });
            const nextOrder = (agg._max.displayOrder ?? 0) + 1;

            return tx.category.create({
                data: {
                    name: trimmedName,
                    displayOrder: nextOrder,
                    hotelId,
                },
            });
        });

        await logAudit({
            req,
            action: "CATEGORY_CREATED",
            entityType: "Category",
            entityId: String(newCategory.id),
            hotelId,
            metadata: {
                hotelId,
                categoryId: newCategory.id,
                name: newCategory.name,
                displayOrder: newCategory.displayOrder,
            },
        });

        return res.status(201).json({
            success: true,
            message: "Category created successfully",
            category: categorySanitizer(newCategory),
        });
    } catch (error) {
        console.error("Error in createCategory:", error);
        return handlePrismaError(error, res, "Failed to create category");
    }
};

const listCategories = async (req, res) => {
    try {
        const hotelId = req.hotelId;
        const includeInactive = req.query?.includeInactive === "true";

        const categories = await Prisma.category.findMany({
            where: {
                hotelId,
                ...(includeInactive ? {} : { isActive: true }),
            },
            orderBy: [
                { displayOrder: "asc" },
                { id: "asc" },
            ],
            include: {
                _count: {
                    select: {
                        menuItems: {
                            where: { isDeleted: false },
                        },
                    },
                },
            },
        });

        return res.status(200).json({
            success: true,
            message: "Categories fetched successfully",
            count: categories.length,
            categories: categories.map(categorySanitizer),
        });
    } catch (error) {
        console.error("Error in listCategories:", error);
        return handlePrismaError(error, res, "Failed to fetch categories");
    }
};

const updateCategory = async (req, res) => {
    try {
        const hotelId = req.hotelId;
        const id = parsePositiveInt(req.params?.id);
        if (!id) {
            return res.status(400).json({
                success: false,
                message: "A valid category ID is required",
            });
        }

        const { name, isActive } = req.body ?? {};
        const dataToUpdate = {};

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Category name must be a non-empty string",
                });
            }
            const trimmedName = name.trim();
            const duplicate = await Prisma.category.findFirst({
                where: {
                    hotelId,
                    id: { not: id },
                    name: {
                        equals: trimmedName,
                        mode: "insensitive",
                    },
                },
            });
            if (duplicate) {
                return res.status(409).json({
                    success: false,
                    message: "A category with this name already exists in this hotel",
                });
            }
            dataToUpdate.name = trimmedName;
        }

        if (isActive !== undefined) {
            if (typeof isActive !== "boolean") {
                return res.status(400).json({
                    success: false,
                    message: "isActive must be a boolean",
                });
            }
            dataToUpdate.isActive = isActive;
        }

        if (Object.keys(dataToUpdate).length === 0) {
            return res.status(400).json({
                success: false,
                message: "At least one editable field (name or isActive) is required",
            });
        }

        const existingCategory = await Prisma.category.findUnique({
            where: { id_hotelId: { id, hotelId } },
        });
        if (!existingCategory) {
            return res.status(404).json({
                success: false,
                message: "Category not found",
            });
        }

        const updatedCategory = await Prisma.category.update({
            where: { id_hotelId: { id, hotelId } },
            data: dataToUpdate,
        });

        const changes = {};
        for (const key of Object.keys(dataToUpdate)) {
            if (existingCategory[key] !== updatedCategory[key]) {
                changes[key] = {
                    from: existingCategory[key],
                    to: updatedCategory[key],
                };
            }
        }

        if (Object.keys(changes).length > 0) {
            const action =
                changes.isActive && Object.keys(changes).length === 1
                    ? (updatedCategory.isActive ? "CATEGORY_ACTIVATED" : "CATEGORY_DEACTIVATED")
                    : "CATEGORY_UPDATED";

            await logAudit({
                req,
                action,
                entityType: "Category",
                entityId: String(updatedCategory.id),
                hotelId,
                metadata: { hotelId, changes },
            });
        }

        return res.status(200).json({
            success: true,
            message: "Category updated successfully",
            category: categorySanitizer(updatedCategory),
        });
    } catch (error) {
        console.error("Error in updateCategory:", error);
        return handlePrismaError(error, res, "Failed to update category");
    }
};

const reorderCategories = async (req, res) => {
    try {
        const hotelId = req.hotelId;
        const rawIds = Array.isArray(req.body)
            ? req.body
            : (req.body?.orderedIds ?? req.body?.ids);

        if (!Array.isArray(rawIds) || rawIds.length === 0) {
            return res.status(400).json({
                success: false,
                message: "A non-empty ordered array of category IDs is required",
            });
        }

        const parsedIds = rawIds.map(parsePositiveInt);
        if (parsedIds.some((id) => !id)) {
            return res.status(400).json({
                success: false,
                message: "All category IDs must be positive integers",
            });
        }

        if (new Set(parsedIds).size !== parsedIds.length) {
            return res.status(400).json({
                success: false,
                message: "Duplicate category IDs are not allowed",
            });
        }

        const existingCategories = await Prisma.category.findMany({
            where: { hotelId },
            select: { id: true, displayOrder: true },
            orderBy: [
                { displayOrder: "asc" },
                { id: "asc" },
            ],
        });

        const existingIds = new Set(existingCategories.map((c) => c.id));
        const unknownIds = parsedIds.filter((id) => !existingIds.has(id));
        if (unknownIds.length > 0) {
            return res.status(404).json({
                success: false,
                message: "One or more categories do not exist in this hotel",
            });
        }

        const suppliedSet = new Set(parsedIds);
        const remainingIds = existingCategories
            .filter((c) => !suppliedSet.has(c.id))
            .map((c) => c.id);
        const finalOrder = [...parsedIds, ...remainingIds];

        await Prisma.$transaction(
            finalOrder.map((id, index) =>
                Prisma.category.update({
                    where: { id_hotelId: { id, hotelId } },
                    data: { displayOrder: index + 1 },
                })
            )
        );

        await logAudit({
            req,
            action: "CATEGORIES_REORDERED",
            entityType: "Category",
            entityId: null,
            hotelId,
            metadata: { hotelId, orderedIds: finalOrder },
        });

        const updatedCategories = await Prisma.category.findMany({
            where: { hotelId },
            orderBy: [
                { displayOrder: "asc" },
                { id: "asc" },
            ],
            include: {
                _count: {
                    select: {
                        menuItems: {
                            where: { isDeleted: false },
                        },
                    },
                },
            },
        });

        return res.status(200).json({
            success: true,
            message: "Categories reordered successfully",
            count: updatedCategories.length,
            categories: updatedCategories.map(categorySanitizer),
        });
    } catch (error) {
        console.error("Error in reorderCategories:", error);
        return handlePrismaError(error, res, "Failed to reorder categories");
    }
};

const deleteCategory = async (req, res) => {
    try {
        const hotelId = req.hotelId;
        const id = parsePositiveInt(req.params?.id);
        if (!id) {
            return res.status(400).json({
                success: false,
                message: "A valid category ID is required",
            });
        }

        // Count all menuItems including soft-deleted ones, because they still reference this category
        const existingCategory = await Prisma.category.findUnique({
            where: { id_hotelId: { id, hotelId } },
            select: {
                id: true,
                name: true,
                hotelId: true,
                _count: {
                    select: { menuItems: true },
                },
            },
        });

        if (!existingCategory) {
            return res.status(404).json({
                success: false,
                message: "Category not found",
            });
        }

        if (existingCategory._count.menuItems > 0) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete category because menu items still reference it. Deactivate the category instead.",
            });
        }

        const deletedCategory = await Prisma.category.delete({
            where: { id_hotelId: { id, hotelId } },
        });

        await logAudit({
            req,
            action: "CATEGORY_DELETED",
            entityType: "Category",
            entityId: String(deletedCategory.id),
            hotelId,
            metadata: {
                hotelId,
                categoryId: deletedCategory.id,
                name: deletedCategory.name,
            },
        });

        return res.status(200).json({
            success: true,
            message: "Category deleted successfully",
            category: categorySanitizer(deletedCategory),
        });
    } catch (error) {
        console.error("Error in deleteCategory:", error);
        return handlePrismaError(error, res, "Failed to delete category");
    }
};

const categoryController = {
    createCategory,
    listCategories,
    updateCategory,
    reorderCategories,
    deleteCategory,
};

export default categoryController;
