
require("dotenv").config();

const connectDB = require("./config/db");
const Hub = require("./models/Hub");

const addDemoHubs = async () => {
    try {
        await connectDB();

        const hubs = [
            {
                name: "Surat Main Hub",
                address: "Ring Road",
                city: "Surat",
                state: "Gujarat",
                pincode: "395002",
                phone: "9999999991",
                isActive: true
            },
            {
                name: "Ahmedabad Hub",
                address: "Navrangpura",
                city: "Ahmedabad",
                state: "Gujarat",
                pincode: "380009",
                phone: "9999999992",
                isActive: true
            },
            {
                name: "Vadodara Hub",
                address: "Alkapuri",
                city: "Vadodara",
                state: "Gujarat",
                pincode: "390007",
                phone: "9999999993",
                isActive: true
            }
        ];

        for (const hub of hubs) {
            await Hub.updateOne(
                { name: hub.name },
                { $set: hub },
                { upsert: true }
            );
        }

        console.log("Demo hubs added successfully!");

        process.exit(0);

    } catch (error) {
        console.log(error.message);
        process.exit(1);
    }
};

addDemoHubs();
