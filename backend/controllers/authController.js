
const Customer = require("../models/Customer");
const jwt = require("jsonwebtoken");

// REGISTER CUSTOMER
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please enter all required fields"
            });
        }

        // Check existing email
        const existingCustomer = await Customer.findOne({ email });

        if (existingCustomer) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        // Create customer
        const customer = await Customer.create({
            name,
            email,
            password
        });

        res.status(201).json({
            message: "Registration successful",
            customer: {
                id: customer._id,
                name: customer.name,
                email: customer.email,
                role: customer.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// LOGIN CUSTOMER
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Please enter email and password"
            });
        }

        // Find customer
        const customer = await Customer.findOne({ email });

        if (!customer) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Check password
        const isMatch = await customer.comparePassword(password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: customer._id,
                role: customer.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        res.status(200).json({
            message: "Login successful",
            token,
            customer: {
                id: customer._id,
                name: customer.name,
                email: customer.email,
                role: customer.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = { register, login };
