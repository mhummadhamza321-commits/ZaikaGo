const mongoose = require("mongoose");
const path = require("path");

// Load environment variables if you use dotenv
require("dotenv").config({ path: path.join(__dirname, "../server/.env") });

// Import your Food model (make sure the path is correct based on your folder structure)
const Food = require("../server/models/food-model");

// Mapping of Food Names/Keywords to actual file names
const imageMap = {
    "broast": "broast.jpg",
    "burger": "burger.jpg",
    "beef": "classic-beef-burger.jpg",
    "lasagna": "lasagna.jpg",
    "pasta": "pasta.jpg",
    "pizza": "pizza.jpg",
    "sandwich": "sandwich.jpg",
    "shawarma": "shawarma.jpg",
    "spaghetti": "spaghetti.jpg",
    "zinger": "zinger.jpg"
};

const fixImages = async () => {
    try {
        // Connect to MongoDB
        const dbUrl = process.env.MONGO_URI || "mongodb://localhost:27017/zaikago"; // fallback if no env
        await mongoose.connect(dbUrl);
        console.log("Connected to MongoDB...");

        // Get all foods
        const foods = await Food.find({});
        console.log(`Found ${foods.length} foods. Fixing images...\n`);

        let updatedCount = 0;

        for (let food of foods) {
            const foodNameLower = food.name.toLowerCase();
            let newImagePath = "/src/assets/images/default.jpg"; // Fallback

            // Check which keyword matches the food name
            for (const [keyword, filename] of Object.entries(imageMap)) {
                if (foodNameLower.includes(keyword)) {
                    newImagePath = `/src/assets/images/${filename}`;
                    break;
                }
            }

            // Update if the current image doesn't match the correct path
            if (food.image !== newImagePath) {
                food.image = newImagePath;
                await food.save();
                console.log(`✅ Updated "${food.name}" -> ${newImagePath}`);
                updatedCount++;
            }
        }

        console.log(`\n🎉 Done! Total items updated: ${updatedCount}`);
        process.exit(0);

    } catch (error) {
        console.error("❌ Error:", error);
        process.exit(1);
    }
};

fixImages();