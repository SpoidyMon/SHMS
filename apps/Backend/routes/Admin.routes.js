import express from "express";
import reqAuth from "../middleware/reqAuth.middleware.js";
import reqRole from "../middleware/reqRole.middleware.js";
import requireHotelAccess from "../middleware/reqHotelAccess.middleware.js";
import adminController from "../controller/admin.controller.js";
import categoryRouter from "./category.routes.js";

const adminRouter = express.Router();

// Apply authentication and ADMIN role check to all admin routes
// adminRouter.use(reqAuth, reqRole("ADMIN"));
// /admin --> primary route
// adminRouter.post("/create-staff",reqAuth,reqRole("ADMIN"),adminController.createStaffMember)
adminRouter.post("/create-staff",adminController.createStaffMember)
adminRouter.post("/resend-inviteEmail",adminController.resendInvitaionEmail)

// // Admin staff management routes
// adminRouter.post("/create-staff", adminController.createStaffMember);
// adminRouter.post("/resend-inviteEmail", adminController.resendInvitaionEmail);
adminRouter.get("/staff", adminController.listallstaff);
adminRouter.patch("/deactivate-staff", adminController.deactivateUser);
adminRouter.patch("/update-staff", adminController.updateStaff);
adminRouter.patch("/update-staff/:id", adminController.updateStaff);
adminRouter.delete("/delete-staff", adminController.deleteStaff);


// Protect staff routes per-route so table.routes.js can allow MANAGER/WAITER on shared adminRouter
// adminRouter.post("/create-staff", reqAuth, reqRole("ADMIN"), adminController.createStaffMember);
// adminRouter.post("/resend-inviteEmail", reqAuth, reqRole("ADMIN"), adminController.resendInvitaionEmail);
// adminRouter.get("/staff", reqAuth, reqRole("ADMIN"), adminController.listallstaff);
// adminRouter.patch("/deactivate-staff", reqAuth, reqRole("ADMIN"), adminController.deactivateUser);
// adminRouter.patch("/update-staff", reqAuth, reqRole("ADMIN"), adminController.updateStaff);
// adminRouter.patch("/update-staff/:id", reqAuth, reqRole("ADMIN"), adminController.updateStaff);
// adminRouter.delete("/delete-staff", reqAuth, reqRole("ADMIN"), adminController.deleteStaff);
// adminRouter.get("/audit-logs", reqAuth, reqRole("ADMIN"), adminController.getAuditLogs);

// Hotel routes
adminRouter.post("/hotels", reqAuth, reqRole("ADMIN"), adminController.createHotel);
adminRouter.get("/hotels", reqAuth, reqRole("ADMIN"), adminController.getAllOwnedHotels);
adminRouter.get("/hotels/audit-logs", reqAuth, reqRole("ADMIN"), adminController.getOwnerHotelAuditLogs);
adminRouter.get(
    "/hotels/:hotelId",
    reqAuth,
    reqRole("ADMIN", "SUPERVISOR", "MANAGER", "CHEF", "WAITER"),
    requireHotelAccess,
    adminController.getHotelInfo
);
adminRouter.patch("/hotels/:hotelId", reqAuth, reqRole("ADMIN"), requireHotelAccess, adminController.updateHotelInfo);
adminRouter.post("/hotels/:hotelId/staff", reqAuth, reqRole("ADMIN"), requireHotelAccess, adminController.createHotelStaff);
adminRouter.get("/hotels/:hotelId/staff", reqAuth, reqRole("ADMIN"), requireHotelAccess, adminController.listHotelStaff);
adminRouter.patch("/hotels/:hotelId/staff/:staffId", reqAuth, reqRole("ADMIN"), requireHotelAccess, adminController.updateHotelStaff);
adminRouter.patch("/hotels/:hotelId/staff/:staffId/deactivate", reqAuth, reqRole("ADMIN"), requireHotelAccess, adminController.deactivateHotelStaff);
adminRouter.delete("/hotels/:hotelId/staff/:staffId", reqAuth, reqRole("ADMIN"), requireHotelAccess, adminController.deleteHotelStaff);
adminRouter.get("/hotels/:hotelId/audit-logs", reqAuth, reqRole("ADMIN"), requireHotelAccess, adminController.getHotelAuditLogs);
//for category 
adminRouter.use("/hotels/:hotelId/categories", categoryRouter);

export default adminRouter;
