
const express = require("express");

const router = express.Router();

const foodController = require("../controllers/food-controller");

const authMiddleware = require("../middlewares/auth-middleware");
const adminMiddleware = require("../middlewares/admin-middleware");

// =================================
// PUBLIC FOOD ROUTES
// =================================

router.get("/", foodController.getAllFoods);

router.get("/search", foodController.searchFood);

router.get("/filter", foodController.filterFoodByCategory);

router.get("/:id", foodController.getFoodById);

// =================================
// ADMIN-ONLY FOOD MANAGEMENT
// =================================

router.post(
    "/",
    authMiddleware,
    adminMiddleware,
    foodController.addFood
);

router.put(
    "/:id",
    authMiddleware,
    adminMiddleware,
    foodController.updateFood
);

router.delete(
    "/:id",
    authMiddleware,
    adminMiddleware,
    foodController.deleteFood
);

module.exports = router;
