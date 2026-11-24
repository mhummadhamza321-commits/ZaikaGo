const express = require("express");

const router = express.Router();

const cartController = require("../controllers/cart-controller");

const authMiddleware = require("../middlewares/auth-middleware");

router.post("/", authMiddleware, cartController.addToCart);

router.get("/", authMiddleware, cartController.getCart);

router.put("/:cartId", authMiddleware, cartController.updateCart);

router.delete("/", authMiddleware, cartController.clearCart);

router.delete("/:cartId", authMiddleware, cartController.deleteCart);

module.exports = router;