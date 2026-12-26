
import "dotenv/config";
import validateEnv from "./config/env.js";

validateEnv();

import app from "./app.js";
import connectDB from "./config/db.js";
import mongoose from "mongoose";
import transporter from "./services/email.service.js";

const PORT = process.env.PORT || 8000;

let server;

const startServer = async () => {
    try {
        await connectDB();

        await transporter.verify();
        console.log("SMTP Server is ready");

        server = app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

const shutdown = async (signal) => {
    console.log(`${signal} received. Shutting down...`);

    try {
        if (server) {
            await new Promise((resolve, reject) => {
                server.close((error) => {
                    if (error) reject(error);
                    else resolve();
                });
            });
        }

        await mongoose.connection.close();

        console.log("MongoDB connection closed.");
        console.log("Server shut down successfully.");

        process.exit(0);

    } catch (error) {
        console.error("Shutdown error:", error);
        process.exit(1);
    }
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();
