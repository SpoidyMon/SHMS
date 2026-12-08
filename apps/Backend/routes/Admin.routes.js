import express from "express";
import reqAuth from "../middleware/reqAuth.middleware.js";
import reqRole from "../middleware/reqRole.middleware.js";
import adminController from "../controller/admin.controller.js";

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

export default adminRouter;
