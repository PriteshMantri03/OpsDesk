const mongoose = require("mongoose");

/**
 * db.js
 *
 * Handles the MongoDB connection setup via Mongoose. Exposes a single
 * connectDB function that server.js calls at startup. Kept isolated
 * from app.js/server.js's own responsibilities — this file only knows
 * how to connect to the database, nothing about Express or routes.
 */

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);

        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`❌ MongoDB Connection Error: ${error.message}`);
        // Exit the process with failure — a backend with no database
        // connection should not continue running and silently fail later
        // on the first query.
        process.exit(1);
    }
};

module.exports = connectDB;