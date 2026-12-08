import express from "express"
import reqAuth from "../middleware/reqAuth.middleware.js";
import reqRole from "../middleware/reqRole.middleware.js";
import adminRouter from "./Admin.routes.js";
import tableController from "../controller/table.controller.js";

const public_tableRouter=express.Router()

// special ADMIN level routes for the table management
adminRouter.post("/tables",reqAuth,reqRole("ADMIN"),tableController.createTable);
adminRouter.get("/tables",reqAuth,reqRole("ADMIN","MANAGER","WAITER"),tableController.listAllTableStatus);
adminRouter.patch("/tables/:id",reqAuth,reqRole("ADMIN","MANAGER"),tableController.updateTable);
adminRouter.delete("/tables/:id",reqAuth,reqRole("ADMIN"),tableController.deactivateTable);
adminRouter.get("/tables/:id/qr",reqAuth,reqRole("ADMIN"),tableController.getQRPNG);
adminRouter.post("/tables/:id/qr/rotate",reqAuth,reqRole("ADMIN"),tableController.newQRtoken);


public_tableRouter.get("/:qrtoken",tableController.customerTableService)

export default public_tableRouter;