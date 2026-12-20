const dns = require("node:dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const dotenv = require("dotenv");
dotenv.config();

const validateEnvironment = require("./config/validateEnvironment");
validateEnvironment();

require("./models"); // ensures all schemas are registered before the app starts

const app = require("./app");
const connectDB = require("./config/db");

/**
 * server.js
 *
 * Owns starting the HTTP server. Separate from app.js (which only
 * configures middleware/routes) per clean architecture — this file's
 * sole responsibility is connecting to the database and binding the
 * configured app to a port. The server only starts accepting requests
 * once the database connection succeeds, to avoid serving traffic
 * before Mongoose is ready.
 */

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`✅ Incidex Backend running on http://localhost:${PORT}`);
  });
});