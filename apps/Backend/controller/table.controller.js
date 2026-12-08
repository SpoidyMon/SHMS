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

const tableSanitizer = (table) => {
    if (!table) return null;

    return {
        id: table.id,
        number: table.number,
        capacity: table.capacity,
        status: table.status,
        isActive: table.isActive,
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
        isDeleted: menuItem.isDeleted,
        isAvailable: menuItem.isAvailable
    };
};


const createTable = async (req, res) => {
    try {
        const { number, capacity } = req.body;
        if (!number || !capacity) {
            return res.status(409).json({
                success: false,
                message: 'Number and capacity required for the table is required'
            })
        }
        const isTableExisting = await Prisma.table.findUnique({
            where: {
                number
            }
        })
        if (isTableExisting) {
            return res.status(405).json({
                success: false,
                message: 'Table Already Exist'
            })
        }
        const newTable = await Prisma.table.create({
            data: {
                number,
                capacity,
                qrToken: generatedToken()
            }
        })
        if (!newTable) {
            return res.status(409).json({
                success: false,
                message: "Table Creation failed"
            })
        }
        await logAudit({
            req,
            action: "TABLE_CREATED_SUCCESSFULLY",
            entityType: "TABLE",
            entityId: newTable.id,
            metadata: { tableNumber: newTable.number },
        });


        return res.status(200).json({
            success: true,
            message: 'Table Created Successfully',
            table: tableSanitizer(newTable)
        })
    } catch (error) {
        console.log("Error in createTable Controller " + error)
        return res.status(404).json({
            success: false,
            message: "Failed in Creating a Table  "
        })
    }
}

const listAllTableStatus = async (req, res) => {
    try {
        const allTables = await Prisma.table.findMany({
            select: {
                id: true,
                status: true,
                number:true,
                capacity:true,
                isActive:true
            }
        })

        if (!allTables) {
            return res.status(404).json({
                success: true,
                message: "No Tables in DB"
            })
        }

        const sanitizedTables=allTables.map(table=>tableSanitizer(table))

        return res.status(200).json({
            success: true,
            message: "Listed All Tables",
            tables: sanitizedTables,
        })

    } catch (error) {
        console.log("Error in listALlTableStatus " + error)
        return res.status(404).json({
            success: false,
            message: 'Failed in Listing all table status'
        })
    }
}


const updateTable = async (req, res) => {
    try {
        const id = getTableId(req);
        if (!id) {
            return res.status(400).json({
                success: false,
                message: "A valid menu item ID is required"
            });
        }

        const { capacity, status, isActive } = req.body;
        const dataToUpdate = {}

        if (capacity !== undefined) {
            if (!Number.isInteger(capacity) || capacity < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Capacity must be a non-negative integer"
                });
            }
            dataToUpdate.capacity = capacity;
        }

        if (status !== undefined) {
            const statusArray = [AVAILABLE,
                OCCUPIED,
                RESERVED,
                OUT_OF_SERVICE]
            if (!statusArray.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Not a valid status"
                });
            }
            dataToUpdate.status = status;
        }

        if (isActive !== undefined) {
            if (typeof isActive !== Boolean || capacity < 0) {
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

        if (isTableAlreadyExisting) {
            return res.status(409).json({
                success: false,
                message: "Table is already Existing"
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
        return res.status(404).json({
            success: false,
            message: 'Failed in updating table '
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
            return res.status(409).json({
                success: false,
                message: "Table Doesn't Exist"
            })
        }
        if (!isTableExisting.status === "OUT_OF_SERVICE" || !isTableExisting.isActive) {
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
        if (!deactivatedTable) {
            return res.status(404).json({
                success: false,
                message: 'Cant Deactivate User'
            })
        }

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
        return res.status(404).json({
            success: false,
            message: 'Failed in deactivating table '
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
            return res.status(409).json({
                success: false,
                message: 'INVALID TABLE ID'
            })
        }

        if (isTableExisting.status === 'OUT_OF_SERVICE' && !isTableExisting.isActive) {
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
        return res.status(404).json({
            success: false,
            message: 'Failed in getting QR table '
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
                qrToken: generatedToken()
            }
        })

        if (!table) {
            return res.status(404).json({
                success: false,
                message: "Table Doesnt Exist"
            })
        }
        if (table.status === "OUT_OF_SERVICE" && !table.isActive) {
            return res.status(404).json({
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
        if (!tableUpdate) {
            return res.status(404).json({
                success: false,
                message: "Table QR token cant be Updated"
            })
        }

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
        console.log("Error in assigning new QR token")
        return res.status(404).json({
            success: false,
            message: "Failure in assigning a new  QR token to table"
        })
    }
}

//Direct public access without login 
const customerTableService = async (req, res) => {
    try {
        const token = getQRtoken(req);

        if (!token) {
            return res.status(409).json({
                success: false,
                message: 'Token not provided'
            })
        }

        const table = await Prisma.table.findUnique({
            where: {
                qrToken: token
            }
        })
        if (!table) {
            return res.status(404).json({
                success: false,
                message: "Table Not Found"
            })
        }

        if (table.status === "OUT_OF_SERVICE" && !table.isActive) {
            return res.status(404).json({
                success: false,
                message: "Table is Out of Service or not active"
            })
        }

        //change later
        const servingMenu = await Prisma.menuItem.findFirst() //  not appropriate
        return res.status(200).json({
            success: true,
            message: "Table for Service found",
            //only req details of the table are returned
            table: publicEndpoint_tableSanitizer(table),
            menu: menuItemSanitizer(servingMenu)// add this later
        })

    } catch (error) {
        console.log("Error in Customer Table Service ")
        return res.status(404).json({
            succes: false,
            message: "Table is Not in Service to customer due to some reasons"
        })
    }
}


//need to create a status update and add it to the routes

const tableController = {
    createTable, listAllTableStatus, updateTable, deactivateTable, getQRPNG, newQRtoken, customerTableService
}
export default tableController;