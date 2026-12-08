
const express = require("express");

const router = express.Router();

const {
    getHubs,
    updateHub
} = require("../controllers/hubController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// Get all active hubs
router.get("/", getHubs);

// Update hub (admin only)
router.patch(
    "/:id",
    protect,
    authorize("admin"),
    updateHub
);

module.exports = router;
