import express from "express";
import reqAuth from "../middleware/reqAuth.middleware.js";
import reqRole from "../middleware/reqRole.middleware.js";
import requireHotelAccess from "../middleware/reqHotelAccess.middleware.js";
import categoryController from "../controller/category.controller.js";

const categoryRouter = express.Router({ mergeParams: true });

categoryRouter.post(
    "/",
    reqAuth,
    reqRole("ADMIN", "MANAGER"),
    requireHotelAccess,
    categoryController.createCategory
);

categoryRouter.get(
    "/",
    reqAuth,
    reqRole("ADMIN", "SUPERVISOR", "MANAGER", "CHEF", "WAITER"),
    requireHotelAccess,
    categoryController.listCategories
);

categoryRouter.put(
    "/order",
    reqAuth,
    reqRole("ADMIN", "MANAGER"),
    requireHotelAccess,
    categoryController.reorderCategories
);

categoryRouter.patch(
    "/:id",
    reqAuth,
    reqRole("ADMIN", "MANAGER"),
    requireHotelAccess,
    categoryController.updateCategory
);

categoryRouter.delete(
    "/:id",
    reqAuth,
    reqRole("ADMIN", "MANAGER"),
    requireHotelAccess,
    categoryController.deleteCategory
);

export default categoryRouter;
