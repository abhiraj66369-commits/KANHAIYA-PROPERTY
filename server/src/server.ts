import http from "http";
import { Server as SocketIOServer } from "socket.io";
import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { prisma } from "./config/prisma.js";

const app = createApp();
const httpServer = http.createServer(app);

export const io = new SocketIOServer(httpServer, {
  cors: { origin: env.APP_URL.replace(/\/+$/, ""), credentials: true },
});

io.on("connection", (socket) => {
  logger.info(`Socket connected: ${socket.id}`);
  socket.on("disconnect", () => logger.info(`Socket disconnected: ${socket.id}`));
});

httpServer.listen(env.PORT, () => {
  logger.info(`KANHAIYA API running on port ${env.PORT} [${env.NODE_ENV}]`);
});

async function shutdown() {
  logger.info("Shutting down gracefully...");
  await prisma.$disconnect();
  httpServer.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
