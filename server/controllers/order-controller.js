const Order = require("../models/order-model");
const Cart = require("../models/cart-model");
const mongoose = require("mongoose");

const placeOrder = async (req, res) => {
    try {

        const userId = req.user._id;
        const { fullName, phone, address } = req.body;

        if (
            !fullName?.trim() ||
            !phone?.trim() ||
            !address?.trim()
        ) {
            return res.status(400).json({
                message: "Please provide full name, phone number, and delivery address",
            });
        }

        const cart = await Cart.find({
            user: userId,
        }).populate("food");

        if (cart.length === 0) {
            return res.status(400).json({
                message: "Your cart is empty",
            });
        }

        let totalPrice = 0;

        for (let i = 0; i < cart.length; i++) {

            const food = cart[i].food;

            // Check whether food still exists
            if (!food) {
                return res.status(400).json({
                    message: "One or more food items are no longer available",
                });
            }

            if (
                !Number.isInteger(cart[i].quantity) ||
                cart[i].quantity <= 0
            ) {
                return res.status(400).json({
                    message: "Invalid food quantity",
                });
            }

            // Check food availability
            if (!food.available) {
                return res.status(400).json({
                    message: `${food.name} is currently unavailable`,
                });
            }

            totalPrice += food.price * cart[i].quantity;
        }

        const order = await Order.create({
            user: userId,
            deliveryDetails: {
                fullName,
                phone,
                address,
            },
            items: cart.map(item => ({
                food: item.food._id,
                name: item.food.name,
                price: item.food.price,
                quantity: item.quantity,
            })),
            totalPrice,
        });

        await Cart.deleteMany({
            user: userId,
        });

        return res.status(201).json({
            message: "Order Placed Successfully",
            order,
        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Internal Server Error",
        });
    }
};

const getOrders = async (req, res) => {
    try {
        const userId = req.user._id;

        const orders = await Order.find({
            user: userId,
        }).populate("items.food");

        return res.status(200).json({
            orders,
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Internal Server Error",
        });
    }
};

const getOrderDetails = async (req, res) => {
    try {
        const { orderId } = req.params;

        // Validate MongoDB ObjectId
        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                message: "Invalid order ID",
            });
        }

        const order = await Order.findById(orderId)
            .populate("user", "username email phone")
            .populate("items.food");

        if (!order) {
            return res.status(404).json({
                message: "Order Not Found",
            });
        }

        return res.status(200).json({
            order,
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Internal Server Error",
        });
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "Preparing",
            "Out for Delivery",
            "Delivered",
            "Cancelled",
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status",
            });
        }

        const updatedOrder = await Order.findByIdAndUpdate(
            orderId,
            { status },
            {
                new: true,
                runValidators: true,
            }
        )
            .populate("user", "username email phone")
            .populate("items.food");

        if (!updatedOrder) {
            return res.status(404).json({
                message: "Order Not Found",
            });
        }

        return res.status(200).json({
            message: "Order Status Updated Successfully",
            order: updatedOrder,
        });

    } catch (error) {
        console.log(error);

        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid order ID",
            });
        }

        return res.status(500).json({
            message: "Internal Server Error",
        });
    }
};

const getAllOrders = async (req, res) => {
    try {

        const orders = await Order.find().sort({ createdAt: -1 })
            .populate("user", "-password")
            .populate("items.food");

        return res.status(200).json({
            orders,
        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Internal Server Error",
        });

    }
};

const getOrdersByStatus = async (req, res) => {

    try {

        const status = req.params.status;

        const orders = await Order.find({ status })
            .populate("user", "-password")
            .populate("items.food");

        return res.status(200).json({
            orders,
        });
    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Internal Server Error",
        });
    }

};

const getOrderStats = async (req, res) => {
    try {

        const totalOrders = await Order.countDocuments();

        const pending = await Order.countDocuments({
            status: "Pending",
        });

        const preparing = await Order.countDocuments({
            status: "Preparing",
        });

        const outForDelivery = await Order.countDocuments({
            status: "Out for Delivery",
        });

        const delivered = await Order.countDocuments({
            status: "Delivered",
        });

        const cancelled = await Order.countDocuments({
            status: "Cancelled",
        });

        return res.status(200).json({
            totalOrders,
            pending,
            preparing,
            outForDelivery,
            delivered,
            cancelled,
        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Internal Server Error",
        });
    }
};

const getOrderRevenue = async (req, res) => {
    try {

        const result = await Order.aggregate([
            {
                $match: {
                    status: {
                        $ne: "Cancelled",
                    },
                },
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: {
                        $sum: "$totalPrice",
                    },
                },
            },
        ]);

        return res.status(200).json({
            totalRevenue: result[0]?.totalRevenue ?? 0,
        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Internal Server Error",
        });
    }
};

const getBestSellingFoods = async (req, res) => {
    try {

        const result = await Order.aggregate([
            {
                $unwind: "$items"
            },
            {
                $group: {
                    _id: "$items.food",
                    totalSold: {
                        $sum: "$items.quantity"
                    }
                }
            },
            {
                $sort: {
                    totalSold: -1
                }
            },
            {
                $limit: 5
            },
            {
                $lookup: {
                    from: "foods",
                    localField: "_id",
                    foreignField: "_id",
                    as: "food"
                }
            },
            {
                $unwind: "$food"
            },
            {
                $project: {
                    _id: 0,
                    food: 1,
                    totalSold: 1
                }
            }
        ]);

        return res.status(200).json({
            bestSellingFoods: result
        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

const getTodayRevenue = async (req, res) => {
    try {
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const startOfNextDay = new Date(startOfDay);
        startOfNextDay.setDate(startOfNextDay.getDate() + 1);

        const result = await Order.aggregate([
            {
                $match: {
                    status: {
                        $ne: "Cancelled"
                    },
                    createdAt: {
                        $gte: startOfDay,
                        $lt: startOfNextDay
                    }
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: {
                        $sum: "$totalPrice"
                    }
                }
            }
        ]);

        const totalRevenue = result[0]?.totalRevenue ?? 0;

        return res.status(200).json({
            success: true,
            totalRevenue
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

const getRevenueByStatus = async (req, res) => {
    try {

        const revenueByStatus = await Order.aggregate([
            {
                $match: {
                    status: {
                        $ne: "Cancelled"
                    }
                }
            },
            {
                $group: {
                    _id: "$status",
                    totalRevenue: {
                        $sum: "$totalPrice"
                    }
                }
            },
            {
                $sort: {
                    totalRevenue: -1
                }
            },
            {
                $project: {
                    _id: 0,
                    status: "$_id",
                    totalRevenue: 1
                }
            }
        ]);

        return res.status(200).json({
            revenueByStatus
        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }

};

const getDailyOrderStats = async (req, res) => {
    try {
        const result = await Order.aggregate([
            {
                $match: {
                    status: {
                        $ne: "Cancelled"
                    }
                }
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: "%Y-%m-%d",
                            date: "$createdAt"
                        }
                    },
                    totalOrders: {
                        $sum: 1
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    date: "$_id",
                    totalOrders: 1
                }
            },
            {
                $sort: {
                    date: 1
                }
            }
        ]);

        return res.status(200).json({
            dailyOrderStats: result
        });
    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

const getMyOrders = async (req, res) => {
    try {

        const userId = req.user._id;

        const orders = await Order.find({
            user: userId
        }).populate("items.food");

        return res.status(200).json({
            orders
        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

module.exports = {
    placeOrder,
    getOrders,
    getOrderDetails,
    updateOrderStatus,
    getAllOrders,
    getOrdersByStatus,
    getOrderStats,
    getOrderRevenue,
    getBestSellingFoods,
    getTodayRevenue,
    getRevenueByStatus,
    getDailyOrderStats,
    getMyOrders,
};