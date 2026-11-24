const User = require("../models/user-model");
const bcrypt = require("bcryptjs");

const home = (req, res) => {
    res.status(200).json({
        message: "Welcome to ZaikaGo Auth API"
    });
};

const register = async (req, res) => {
    try {

        const { username, email, phone, password } = req.body;
        const userExist = await User.findOne({ email });

        if (userExist) {
            return res.status(400).json({
                message: "Email already exists",
            });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const userCreated = await User.create({
            username,
            email,
            phone,
            password: hashedPassword,
        });

        res.status(201).json({
            message: "User Registered Successfully",
            user: {
                _id: userCreated._id,
                username: userCreated.username,
                email: userCreated.email,
                phone: userCreated.phone,
            },
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Internal Server Error",
        });
    }
};


const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                message: "Invalid Credentials",
            });
        }


        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid Credentials",
            });
        }
        const token = await user.generateToken();

        res.status(200).json({
            message: "Login Successful",
            token,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                phone: user.phone,
                role: user.role,
            },
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Internal Server Error",
        });
    }
};

const user = async (req, res) => {
    try {
        return res.status(200).json({
            user: req.user,
        });
    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Internal Server Error",
        });
    }
};

module.exports = {
    home,
    register,
    login,
    user,
};