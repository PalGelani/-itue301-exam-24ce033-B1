
const Parcel = require("../models/Parcel");
const notificationEmitter = require("../utils/notificationEmitter");

// ======================================
// 1. BOOK A NEW PARCEL
// ======================================

const bookParcel = async (req, res) => {
    try {
        const {
            senderName,
            senderPhone,
            senderAddress,
            receiverName,
            receiverPhone,
            receiverAddress,
            weightKg,
            deliveryType,
            hub
        } = req.body;

        // Validate required fields
        if (
            !senderName ||
            !senderPhone ||
            !senderAddress ||
            !receiverName ||
            !receiverPhone ||
            !receiverAddress ||
            !weightKg ||
            !deliveryType
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required parcel details."
            });
        }

        // Validate weight
        if (Number(weightKg) < 0.1 || !Number.isFinite(Number(weightKg))) {
            return res.status(400).json({
                success: false,
                message: "Parcel weight must be at least 0.1 KG."
            });
        }

        // Validate delivery type
        if (!["standard", "express"].includes(deliveryType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid delivery type."
            });
        }

        // Calculate parcel charge
        let charge = 50 + (20 * Number(weightKg));

        if (deliveryType === "express") {
            charge = charge * 1.5;
        }

        charge = Math.round(charge);

        // Generate tracking ID
        const trackingId =
            "SP" + Date.now() + Math.floor(Math.random() * 1000);

        // Create parcel
        const parcel = await Parcel.create({
            customer: req.user._id,
            senderName,
            senderPhone,
            senderAddress,
            receiverName,
            receiverPhone,
            receiverAddress,
            weightKg: Number(weightKg),
            deliveryType,
            charge,
            trackingId,
            ...(hub ? { hub } : {})
        });

        // Send notification without delaying response
        notificationEmitter.emit("parcelBooked", parcel);

        return res.status(201).json({
            success: true,
            message: "Parcel booked successfully!",
            parcel
        });

    } catch (error) {
        console.error("Parcel Booking Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to book parcel.",
            error: error.message
        });
    }
};


// ======================================
// 2. GET CUSTOMER'S PARCELS
// ======================================

const getMyParcels = async (req, res) => {
    try {
        const parcels = await Parcel.find({
            customer: req.user._id
        })
        .populate("hub", "name city")
        .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: parcels.length,
            parcels
        });

    } catch (error) {
        console.error("Get My Parcels Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your parcels.",
            error: error.message
        });
    }
};


// ======================================
// 3. CANCEL A PARCEL
// ======================================

const cancelParcel = async (req, res) => {
    try {
        const parcel = await Parcel.findOne({
            _id: req.params.id,
            customer: req.user._id
        });

        if (!parcel) {
            return res.status(404).json({
                success: false,
                message: "Parcel not found."
            });
        }

        if (
            parcel.status === "Delivered" ||
            parcel.status === "Cancelled"
        ) {
            return res.status(400).json({
                success: false,
                message: "This parcel cannot be cancelled."
            });
        }

        parcel.status = "Cancelled";

        await parcel.save();

        return res.status(200).json({
            success: true,
            message: "Parcel cancelled successfully.",
            parcel
        });

    } catch (error) {
        console.error("Cancel Parcel Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to cancel parcel.",
            error: error.message
        });
    }
};


// ======================================
// 4. UPDATE PARCEL STATUS
// Existing backend function; no Agent
// Dashboard is being added here.
// ======================================

const updateStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Picked Up",
            "In Transit",
            "Out for Delivery",
            "Delivered"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid parcel status."
            });
        }

        const parcel = await Parcel.findById(req.params.id);

        if (!parcel) {
            return res.status(404).json({
                success: false,
                message: "Parcel not found."
            });
        }

        if (
            parcel.status === "Delivered" ||
            parcel.status === "Cancelled"
        ) {
            return res.status(400).json({
                success: false,
                message: "This parcel cannot be updated."
            });
        }

        parcel.status = status;

        await parcel.save();

        return res.status(200).json({
            success: true,
            message: "Parcel status updated successfully.",
            parcel
        });

    } catch (error) {
        console.error("Update Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update parcel status.",
            error: error.message
        });
    }
};


// ======================================
// EXPORT FUNCTIONS
// ======================================

module.exports = {
    bookParcel,
    getMyParcels,
    cancelParcel,
    updateStatus
};
