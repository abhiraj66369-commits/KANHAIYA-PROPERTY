import winston from "winston";
import { env } from "./env.js";

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    env.NODE_ENV === "production" ? winston.format.json() : winston.format.simple()
  ),
  transports: [new winston.transports.Console()],
});
