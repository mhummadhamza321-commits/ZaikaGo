const express = require("express");

const router = express.Router();

const authController = require("../controllers/auth-controller");

const authMiddleware = require("../middlewares/auth-middleware");

router.get("/", authController.home);

router.post("/register", authController.register);

router.post("/login", authController.login);

router.get("/user", authMiddleware, authController.user);

module.exports = router;