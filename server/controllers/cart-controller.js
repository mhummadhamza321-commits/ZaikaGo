const Cart = require("../models/cart-model");
const Food = require("../models/food-model");
const mongoose = require("mongoose");

const addToCart = async (req, res) => {
    try {

        const { food, quantity } = req.body;

        const requestedQuantity = quantity ?? 1;

        if (!food || !mongoose.Types.ObjectId.isValid(food)) {
            return res.status(400).json({
                message: "Invalid food ID",
            });
        }

        if (
            quantity !== undefined &&
            (!Number.isInteger(quantity) || quantity <= 0)
        ) {
            return res.status(400).json({
                message: "Invalid food quantity",
            });
        }

        const userId = req.user._id;

        const foodItem = await Food.findById(food);

        if (!foodItem) {
            return res.status(404).json({
                message: "Food not found",
            });
        }

        if (!foodItem.available) {
            return res.status(400).json({
                message: `${foodItem.name} is currently unavailable`,
            });
        }

        const existingItem = await Cart.findOne({
            user: userId,
            food
        });

        if (existingItem) {

            existingItem.quantity += requestedQuantity;

            await existingItem.save();

            return res.status(200).json({
                message: "Cart Quantity Updated Successfully",
                cart: existingItem
            });
        }

        const cartCreated = await Cart.create({
            user: userId,
            food,
            quantity: requestedQuantity
        });

        return res.status(201).json({
            message: "Food Added to Cart Successfully",
            cart: cartCreated
        });

    } catch (error) {

        console.log(error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "This food is already being added to your cart. Please try again.",
            });
        };

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

const getCart = async (req, res) => {
    try {
        const userId = req.user._id;

        const cart = await Cart.find({
            user: userId
        }).populate("food");

        return res.status(200).json({
            cart
        });
    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

const updateCart = async (req, res) => {
    try {
        const cartId = req.params.cartId;
        const { quantity } = req.body;

        if (!mongoose.Types.ObjectId.isValid(cartId)) {
            return res.status(400).json({
                message: "Invalid cart ID",
            });
        }

        if (
            !Number.isInteger(quantity) ||
            quantity <= 0
        ) {
            return res.status(400).json({
                message: "Invalid food quantity",
            });
        }

        const userId = req.user._id;

        const updatedCart = await Cart.findOneAndUpdate(
            {
                _id: cartId,
                user: userId
            },
            {
                quantity
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedCart) {
            return res.status(404).json({
                message: "Cart Item Not Found"
            });
        }

        return res.status(200).json({
            message: "Cart Updated Successfully",
            cart: updatedCart
        });

    } catch (error) {
        console.log(error);

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

const deleteCart = async (req, res) => {
    try {
        const cartId = req.params.cartId;
        const userId = req.user._id;
        if (!mongoose.Types.ObjectId.isValid(cartId)) {
            return res.status(400).json({
                message: "Invalid cart ID",
            });
        }

        const deletedCart = await Cart.findOneAndDelete({
            _id: cartId,
            user: userId
        });

        if (!deletedCart) {
            return res.status(404).json({
                message: "Cart Item Not Found"
            });
        }

        return res.status(200).json({
            message: "Cart Item Deleted Successfully",
            cart: deletedCart
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

const clearCart = async (req, res) => {
    try {
        const userId = req.user._id;

        await Cart.deleteMany({
            user: userId
        });

        return res.status(200).json({
            message: "Cart Cleared Successfully"
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

module.exports = {
    addToCart,
    getCart,
    updateCart,
    deleteCart,
    clearCart,
};