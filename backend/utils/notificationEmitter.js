
const EventEmitter = require("events");

const notificationEmitter = new EventEmitter();

// Listen for parcel booking event
notificationEmitter.on("parcelBooked", (parcel) => {
    console.log("Notification processing started...");

    // Notification takes 2 seconds
    setTimeout(() => {
        console.log("Parcel booking notification sent!");
        console.log("Tracking ID:", parcel.trackingId);
    }, 2000);
});

module.exports = notificationEmitter;
