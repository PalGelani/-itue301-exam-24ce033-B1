
const express = require("express");

const router = express.Router();

const {
    bookParcel,
    getMyParcels,
    cancelParcel,
    updateStatus
} = require("../controllers/parcelController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// Book a new parcel
router.post("/", protect, bookParcel);

// Get parcels of logged-in customer
router.get("/my", protect, getMyParcels);

// Cancel a parcel
router.patch("/:id/cancel", protect, cancelParcel);

// Update parcel status (agent or admin only)
router.patch(
    "/:id/status",
    protect,
    authorize("agent", "admin"),
    updateStatus
);

module.exports = router;
