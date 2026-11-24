const express = require("express");

const router = express.Router();

router.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Welcome to ZaikaGo API 🚀"
    });
});

module.exports = router;