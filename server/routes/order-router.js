const express = require("express");

const router = express.Router();

const orderController = require("../controllers/order-controller");

const authMiddleware = require("../middlewares/auth-middleware");

const adminMiddleware = require("../middlewares/admin-middleware");

router.post("/", authMiddleware, orderController.placeOrder);

router.get("/", authMiddleware, adminMiddleware, orderController.getAllOrders);

router.get("/status/:status", authMiddleware, adminMiddleware, orderController.getOrdersByStatus);

router.get("/stats", authMiddleware, adminMiddleware, orderController.getOrderStats);

router.get("/revenue", authMiddleware, adminMiddleware, orderController.getOrderRevenue);

router.get("/best-selling-foods", authMiddleware, adminMiddleware, orderController.getBestSellingFoods);

router.get("/today-revenue", authMiddleware, adminMiddleware, orderController.getTodayRevenue);

router.get("/revenue-by-status", authMiddleware, adminMiddleware, orderController.getRevenueByStatus);

router.get("/daily-order-stats", authMiddleware, adminMiddleware, orderController.getDailyOrderStats);

router.get("/my-orders", authMiddleware, orderController.getMyOrders);

router.get("/details/:orderId", authMiddleware, adminMiddleware, orderController.getOrderDetails);

router.put("/:orderId", authMiddleware, adminMiddleware, orderController.updateOrderStatus);

module.exports = router;