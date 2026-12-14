const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 10000,
            connectTimeoutMS: 10000,
            socketTimeoutMS: 45000
        });

        console.log("MongoDB connected successfully!");

    } catch (error) {
        console.error("MongoDB connection error:");
        console.error("Error name:", error.name);
        console.error("Error message:", error.message);

        throw error;
    }
};

module.exports = connectDB;