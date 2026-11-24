const Food = require("../models/food-model");

const addFood = async (req, res) => {
    try {
        const { name, price, description, category, image, available } = req.body;

        const foodCreated = await Food.create({
            name, price, description, category, image, available,
        });

        return res.status(201).json({
            message: "Food Added Successfully",
            food: foodCreated,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

const getAllFoods = async (req, res) => {
    try {
        const foods = await Food.find();
        return res.status(200).json({ foods });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

const getFoodById = async (req, res) => {
    try {
        const food = await Food.findById(req.params.id);

        if (!food) {
            return res.status(404).json({ message: "Food not found" });
        }
        return res.status(200).json({ food });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

const updateFood = async (req, res) => {
    try {
        // ✅ FIX 3: only pick allowed fields (no mass assignment)
        const { name, price, description, category, image, available } = req.body;

        // ✅ FIX 4: runValidators makes schema rules (price min:0 etc.) apply on update
        const food = await Food.findByIdAndUpdate(
            req.params.id,
            { name, price, description, category, image, available },
            { new: true, runValidators: true }
        );

        if (!food) {
            return res.status(404).json({ message: "Food not found" });
        }
        return res.status(200).json({
            message: "Food updated successfully",
            food,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

const deleteFood = async (req, res) => {
    try {
        const food = await Food.findByIdAndDelete(req.params.id);

        if (!food) {
            return res.status(404).json({ message: "Food not found" });
        }
        return res.status(200).json({
            message: "Food deleted successfully",
            food,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

const searchFood = async (req, res) => {
    try {
        const keyword = req.query.keyword;

        // ✅ FIX 1: missing/empty keyword = return all (don't crash)
        if (!keyword || keyword.trim() === "") {
            const foods = await Food.find();
            return res.status(200).json({ foods });
        }

        const foods = await Food.find({
            name: { $regex: keyword, $options: "i" }, // "i" = case-insensitive
        });

        return res.status(200).json({ foods });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

const filterFoodByCategory = async (req, res) => {
    try {
        const category = req.query.category;

        // ✅ FIX 2: empty list is 200, not 404
        if (!category) {
            return res.status(400).json({ message: "category query is required" });
        }

        const foods = await Food.find({ category });

        return res.status(200).json({ foods });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

module.exports = {
    addFood,
    getAllFoods,
    getFoodById,
    updateFood,
    deleteFood,
    searchFood,
    filterFoodByCategory,
};