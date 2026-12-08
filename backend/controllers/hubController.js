
const Hub = require("../models/Hub");
const cache = require("../utils/cache");

// GET ALL HUBS WITH CACHING
const getHubs = async (req, res) => {
    try {
        const cachedHubs = cache.get("hubs");

        // If data exists in cache
        if (cachedHubs !== undefined) {
            res.set("X-Cache", "HIT");

            return res.status(200).json({
                message: "Hubs fetched from cache",
                total: cachedHubs.length,
                hubs: cachedHubs
            });
        }

        // Fetch data from MongoDB
        const hubs = await Hub.find({ isActive: true });

        // Store data for 60 seconds
        cache.set("hubs", hubs);

        res.set("X-Cache", "MISS");

        return res.status(200).json({
            message: "Hubs fetched from database",
            total: hubs.length,
            hubs
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// UPDATE HUB
const updateHub = async (req, res) => {
    try {
        const updatedHub = await Hub.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedHub) {
            return res.status(404).json({
                message: "Hub not found"
            });
        }

        // Clear old cache
        cache.del("hubs");

        res.status(200).json({
            message: "Hub updated successfully",
            hub: updatedHub
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getHubs,
    updateHub
};
