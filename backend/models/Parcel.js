
const mongoose = require("mongoose");

const parcelSchema = new mongoose.Schema(
    {
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer",
            required: true
        },

        senderName: {
            type: String,
            required: true,
            trim: true
        },

        senderPhone: {
            type: String,
            required: true
        },

        senderAddress: {
            type: String,
            required: true
        },

        receiverName: {
            type: String,
            required: true,
            trim: true
        },

        receiverPhone: {
            type: String,
            required: true
        },

        receiverAddress: {
            type: String,
            required: true
        },

        weightKg: {
            type: Number,
            required: true,
            min: 0.1
        },

        deliveryType: {
            type: String,
            enum: ["standard", "express"],
            default: "standard"
        },

        charge: {
            type: Number,
            required: true,
            min: 0
        },

        status: {
            type: String,
            enum: [
                "Booked",
                "Picked Up",
                "In Transit",
                "Out for Delivery",
                "Delivered",
                "Cancelled"
            ],
            default: "Booked"
        },

        trackingId: {
            type: String,
            unique: true,
            required: true
        },

        hub: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Hub"
        }
    },
    {
        timestamps: true
    }
);

const Parcel = mongoose.model("Parcel", parcelSchema);

module.exports = Parcel;
