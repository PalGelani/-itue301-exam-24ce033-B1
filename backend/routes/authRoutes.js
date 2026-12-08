
const express = require("express");

const router = express.Router();

const {
    register,
    login
} = require("../controllers/authController");

// Customer registration
router.post("/register", register);

// Customer login
router.post("/login", login);

module.exports = router;

