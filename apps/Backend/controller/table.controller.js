import { randomBytes } from "node:crypto";
import { prisma as Prisma } from "../config/database.js"
import QRCode from "qrcode"
import config from "../config/config.js";
import logAudit from "../config/logs.audit.js";


const getTableId = (req) => {
    const id = req.params.id?.trim();
    return id && id.length > 0 ? id : null;
};

const getQRtoken = (req) => {
    const token = req.params?.qrtoken;
    return typeof token === "string" && token.length === 22 ? token : "";
};

const generatedToken = () => randomBytes(16).toString("base64url")

const publicEndpoint_tableSanitizer = (table) => {
    if (!table) return null;

    return {
        number: table.number,
        capacity: table.capacity,
        status: table.status,
    }
}

const parsePositiveInt = (value) => {
    const num = Number(value);
    return Number.isInteger(num) && num > 0 ? num : null;
};

const ALLOWED_TABLE_SIZES = ["SMALL", "MEDIUM", "LARGE"];

const tableSanitizer = (table) => {
    if (!table) return null;

    return {
        id: table.id,
        number: table.number,
        capacity: table.capacity,
        tableSize: table.tableSize ?? "MEDIUM",
        floor: table.floor ?? "Ground",
        status: table.status,
        reservationTime: table.reservationTime ?? null,
        isActive: table.isActive,
        hotelId: table.hotelId ?? null,
        ...(table.hotel ? { hotel: table.hotel } : {}),
        createdAt: table.createdAt,
        updatedAt: table.updatedAt
    }
}

const menuItemSanitizer = (menuItem) => {
    if (!menuItem) return null;

    return {
        id: menuItem.id,
        name: menuItem.name,
        description: menuItem.description,
        price: menuItem.price,
        image: menuItem.image,
        category: menuItem.category ?? null,
        isVeg: menuItem.isVeg,
        isAvailable: menuItem.isAvailable,
        newListing: Boolean(menuItem.newListing)
    };
};


const createTable = async (req, res) => {
    try {
        const { hotelId: rawHotelId, number, capacity, tableSize, floor, reservationTime } = req.body ?? {};
        const parsedHotelId = parsePositiveInt(rawHotelId);

        if (!parsedHotelId) {
            return res.status(400).json({
                success: false,
                message: "A valid hotelId is required"
            });
        }

        const ownedHotel = await Prisma.hotel.findFirst({
            where: { id: parsedHotelId, ownerId: req.user?.id },
            select: { id: true }
        });
        if (!ownedHotel) {
            return res.status(403).json({
                success: false,
                message: "Hotel does not exist or is not owned by you"
            });
        }

        if (!Number.isInteger(number) || number <= 0 || !Number.isInteger(capacity) || capacity <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid positive integer table number and capacity are required"
            });
        }

        const dataToCreate = {
            hotelId: parsedHotelId,
            number,
            capacity,
            qrToken: generatedToken()
        };

        if (tableSize !== undefined) {
            if (typeof tableSize !== "string" || !ALLOWED_TABLE_SIZES.includes(tableSize.trim().toUpperCase())) {
                return res.status(400).json({
                    success: false,
                    message: "tableSize must be one of SMALL, MEDIUM, or LARGE"
                });
            }
            dataToCreate.tableSize = tableSize.trim().toUpperCase();
        }

        if (floor !== undefined) {
            if (typeof floor !== "string" || !floor.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "floor must be a non-empty string"
                });
            }
            dataToCreate.floor = floor.trim();
        }

        if (reservationTime !== undefined && reservationTime !== null && reservationTime !== "") {
            const parsedDate = new Date(reservationTime);
            if (Number.isNaN(parsedDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "reservationTime must be a valid ISO date/time or null"
                });
            }
            dataToCreate.reservationTime = parsedDate;
        }

        const isTableExisting = await Prisma.table.findUnique({
            where: {
                hotelId_number: {
                    hotelId: parsedHotelId,
                    number
                }
            }
        });
        if (isTableExisting) {
            return res.status(409).json({
                success: false,
                message: "Table Already Exist in this hotel"
            });
        }

        const newTable = await Prisma.table.create({
            data: dataToCreate,
            include: {
                hotel: {
                    select: { id: true, name: true }
                }
            }
        });

        await logAudit({
            req,
            action: "TABLE_CREATED_SUCCESSFULLY",
            entityType: "TABLE",
            entityId: newTable.id,
            hotelId: parsedHotelId,
            metadata: { hotelId: parsedHotelId, tableNumber: newTable.number },
        });

        return res.status(201).json({
            success: true,
            message: "Table Created Successfully",
            table: tableSanitizer(newTable)
        });
    } catch (error) {
        console.log("Error in createTable Controller " + error);
        return res.status(500).json({
            success: false,
            message: "Failed in Creating a Table"
        });
    }
};

const listAllTableStatus = async (req, res) => {
    try {
        if (!req.user?.id) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const rawHotelId = req.hotelId ?? req.params?.hotelId ?? req.query?.hotelId;
        let where;

        if (req.user.role === "ADMIN") {
            where = {
                hotel: {
                    ownerId: req.user.id
                }
            };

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

            where = {
                hotelId: userHotelId
            };
        }

        const allTables = await Prisma.table.findMany({
            where,
            select: {
                id: true,
                status: true,
                number: true,
                capacity: true,
                tableSize: true,
                floor: true,
                reservationTime: true,
                isActive: true,
                hotelId: true,
                hotel: {
                    select: {
                        id: true,
                        name: true
                    }
                },
                createdAt: true,
                updatedAt: true
            },
            orderBy: [
                { hotelId: "asc" },
                { number: "asc" }
            ]
        });

        const sanitizedTables = allTables.map(table => tableSanitizer(table));

        return res.status(200).json({
            success: true,
            message: "Listed All Tables",
            count: sanitizedTables.length,
            tables: sanitizedTables,
        });

    } catch (error) {
        console.log("Error in listAllTableStatus " + error);
        return res.status(500).json({
            success: false,
            message: 'Failed in Listing all table status'
        });
    }
}


const updateTable = async (req, res) => {
    try {
        const id = getTableId(req);
        if (!id) {
            return res.status(400).json({
                success: false,
                message: "A valid table ID is required"
            });
        }

        const { capacity, status, isActive, tableSize, floor, reservationTime } = req.body ?? {};
        const dataToUpdate = {}

        if (capacity !== undefined) {
            if (!Number.isInteger(capacity) || capacity <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Capacity must be a positive integer"
                });
            }
            dataToUpdate.capacity = capacity;
        }

        if (tableSize !== undefined) {
            if (typeof tableSize !== "string" || !ALLOWED_TABLE_SIZES.includes(tableSize.trim().toUpperCase())) {
                return res.status(400).json({
                    success: false,
                    message: "tableSize must be one of SMALL, MEDIUM, or LARGE"
                });
            }
            dataToUpdate.tableSize = tableSize.trim().toUpperCase();
        }

        if (floor !== undefined) {
            if (typeof floor !== "string" || !floor.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "floor must be a non-empty string"
                });
            }
            dataToUpdate.floor = floor.trim();
        }

        if (reservationTime !== undefined) {
            if (reservationTime === null || reservationTime === "") {
                dataToUpdate.reservationTime = null;
            } else {
                const parsedDate = new Date(reservationTime);
                if (Number.isNaN(parsedDate.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: "reservationTime must be a valid ISO date/time or null"
                    });
                }
                dataToUpdate.reservationTime = parsedDate;
            }
        }

        if (status !== undefined) {
            const statusArray = ["AVAILABLE",
                "OCCUPIED",
                "RESERVED",
                "OUT_OF_SERVICE"]
            if (!statusArray.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Not a valid status"
                });
            }
            dataToUpdate.status = status;
            if (status !== "RESERVED" && reservationTime === undefined) {
                dataToUpdate.reservationTime = null;
            }
        }

        if (isActive !== undefined) {
            if (typeof isActive !== "boolean") {
                return res.status(400).json({
                    success: false,
                    message: "isActive must be a True or False"
                });
            }
            dataToUpdate.isActive = isActive;
        }

        if (Object.keys(dataToUpdate).length === 0) {
            return res.status(400).json({
                success: false,
                message: "At least one field is required to make update"
            });
        }

        const isTableAlreadyExisting = await Prisma.table.findUnique({
            where: {
                id
            }
        })

        if (!isTableAlreadyExisting) {
            return res.status(404).json({
                success: false,
                message: "Table does not exist"
            })
        }
        const updatedTable = await Prisma.table.update({
            where: {
                id
            },
            data: dataToUpdate
        })

        await logAudit({
            req,
            action: "TABLE_UPDATED_SUCCESSFULLY",
            entityType: "TABLE",
            entityId: updatedTable.id,
            metadata: { tableNumber: updatedTable.number },
        });

        return res.status(200).json({
            success: true,
            message: "Table Updated Successfully",
            table: tableSanitizer(updatedTable)
        })
    } catch (error) {
        console.log("Error in UpdateTable " + error)
        return res.status(500).json({
            success: false,
            message: 'Failed in updating table'
        })
    }
}



const deactivateTable = async (req, res) => {
    try {
        const id = getTableId(req);

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Invalid table ID"
            });
        }
        const isTableExisting = await Prisma.table.findUnique({
            where: {
                id
            }
        })

        if (!isTableExisting) {
            return res.status(404).json({
                success: false,
                message: "Table Doesn't Exist"
            })
        }
        if (isTableExisting.status === "OUT_OF_SERVICE" && !isTableExisting.isActive) {
            return res.status(409).json({
                success: false,
                message: 'Table already deactivated'
            })
        }

        const deactivatedTable = await Prisma.table.update({
            where: {
                id,
            },
            data: {
                status: "OUT_OF_SERVICE",
                isActive: false
            }
        })

        await logAudit({
            req,
            action: "TABLE_DELETED_SUCCESSFULLY",
            entityType: "TABLE",
            entityId: deactivatedTable.id,
            metadata: { tableNumber: deactivatedTable.number },
        });

        return res.status(200).json({
            success: true,
            message: "Table is Deactivated(OUT OF SEVRICE)",
            table: tableSanitizer(deactivatedTable)
        })

    } catch (error) {
        console.log("Error in deactivateTable " + error)
        return res.status(500).json({
            success: false,
            message: 'Failed in deactivating table'
        })
    }
}


const getQRPNG = async (req, res) => {
    try {
        const id = getTableId(req);

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Invalid table ID"
            });
        }

        const isTableExisting = await Prisma.table.findUnique({
            where: {
                id
            },
            select: {
                number: true, status: true, isActive: true, qrToken: true
            }
        })
        if (!isTableExisting) {
            return res.status(404).json({
                success: false,
                message: 'Table does not exist'
            })
        }

        if (isTableExisting.status === 'OUT_OF_SERVICE' || !isTableExisting.isActive) {
            return res.status(409).json({
                success: false,
                message: "Table Has been deactivated"
            })
        }

        const url = `${config.PUBLIC_APP_URL}/t/${isTableExisting.qrToken}`

        const png = await QRCode.toBuffer(url, {
            type: 'png',
            width: 512,
            margin: 2,
            errorCorrectionLevel: 'M',
        })

        res.set({
            "Content-Type": "image/png",
            "Content-Disposition": `inline; filename="table-${isTableExisting.number}-qr.png"`,
            "Cache-Control": "no-store", // the token can be rotated, so don't cache
        });

        return res.status(200).send(png);

    } catch (error) {
        console.log("Error in getting QR PNG " + error)
        return res.status(500).json({
            success: false,
            message: 'Failed in getting QR table'
        })

    }
}

//Generating a new QR for the table 
const newQRtoken = async (req, res) => {
    try {
        const id = getTableId(req);

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Invalid table ID"
            });
        }

        const table = await Prisma.table.findUnique({
            where: {
                id
            },
            select: {
                qrToken: true, status: true, isActive: true
            }
        })

        if (!table) {
            return res.status(404).json({
                success: false,
                message: "Table Doesnt Exist"
            })
        }
        if (table.status === "OUT_OF_SERVICE" || !table.isActive) {
            return res.status(409).json({
                success: false,
                message: "Table is Out of Service or not active"
            })
        }

        const tableUpdate = await Prisma.table.update({
            where: {
                id
            },
            data: {
                qrToken: generatedToken()
            }
        })

        await logAudit({
            req,
            action: "TABLE_QR_ROTATED_SUCCESSFULLY",
            entityType: "TABLE",
            entityId: tableUpdate.id,
            metadata: { tableNumber: tableUpdate.number },
        });

        return res.status(200).json({
            success: true,
            message: "Assigned New Qr token to table",
            table: tableSanitizer(tableUpdate)
        })
    } catch (error) {
        console.log("Error in assigning new QR token", error)
        return res.status(500).json({
            success: false,
            message: "Failure in assigning a new QR token to table"
        })
    }
}

//Direct public access without login 
const customerTableService = async (req, res) => {
    try {
        const token = getQRtoken(req);

        if (!token) {
            return res.status(404).json({
                success: false,
                message: 'Invalid QR'
            })
        }

        const table = await Prisma.table.findUnique({
            where: {
                qrToken: token
            }
        })
        if (!table || table.status === "OUT_OF_SERVICE" || !table.isActive) {
            return res.status(404).json({
                success: false,
                message: "Invalid QR"
            })
        }

        const servingMenu = await Prisma.menuItem.findMany({
            where: {
                isDeleted: false,
                isAvailable: true,
                category: {
                    isActive: true
                }
            },
            // include: {
            //     category: {
            //         select: {
            //             id: true,
            //             name: true,
            //             displayOrder: true
            //         }
            //     }
            // },
            // orderBy: [
            //     { category: { displayOrder: "asc" } },
            //     { name: "asc" }
            // ]
        })

        return res.status(200).json({
            success: true,
            message: "Table for Service found",
            //only req details of the table are returned
            table: publicEndpoint_tableSanitizer(table),
            menu: servingMenu.map(menuItemSanitizer)
        })

    } catch (error) {
        console.log("Error in Customer Table Service", error)
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}


//need to create a status update and add it to the routes

const tableController = {
    createTable, listAllTableStatus, updateTable, deactivateTable, getQRPNG, newQRtoken, customerTableService
}
export default tableController;