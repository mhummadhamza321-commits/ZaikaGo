
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const requiredEnvVariables = ["MONGODB_URI", "JWT_SECRET"];

const missingEnvVariables = requiredEnvVariables.filter(
    (variable) => !process.env[variable]
);

if (missingEnvVariables.length > 0) {
    console.error(
        `❌ Missing environment variables: ${missingEnvVariables.join(", ")}`
    );
    process.exit(1);
}

const connectDB = require("./config/db");

const authRouter = require("./routes/auth-router");
const foodRouter = require("./routes/food-router");
const cartRouter = require("./routes/cart-router");
const orderRouter = require("./routes/order-router");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api/food", foodRouter);
app.use("/api/cart", cartRouter);
app.use("/api/order", orderRouter);

app.get("/", (req, res) => {
    res.send("🚀 ZaikaGo API Running...");
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`✅ Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("❌ Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
