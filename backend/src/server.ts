import "reflect-metadata";
import "dotenv/config";
import type { AddressInfo } from "net";
import createLogger from "./utils/logger.js";
import { AppDataSource } from "./data-source.js";
import app from "./app.js";

const PORT = process.env.PORT || 3001;
const logger = createLogger();

async function start() {
  try {
    await AppDataSource.initialize();
    logger.info("Database connected");

    const server = app.listen(PORT, () => {
      logger.info("Server is listening on port %d", (server.address() as AddressInfo).port);
    });

    server.keepAliveTimeout = 0;
  } catch (err) {
    logger.error("Failed to start server: %s", err);
    process.exit(1);
  }
}

start();
