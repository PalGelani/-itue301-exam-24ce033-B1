
const NodeCache = require("node-cache");

// Create cache with 60 seconds expiry
const cache = new NodeCache({
    stdTTL: 60,
    checkperiod: 120
});

module.exports = cache;
