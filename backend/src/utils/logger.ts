import winston from "winston";

const logLevel = process.env.LOG_LEVEL || "info";
const { format, transports } = winston;

let logger: winston.Logger | undefined;

export default function createLogger(): winston.Logger {
  if (logger) return logger;

  logger = winston.createLogger({
    level: logLevel,
    format: format.combine(
      format.splat(),
      format.metadata(),
      format.timestamp(),
      format.printf(({ timestamp, level, message, metadata }) => {
        let msg = `[${timestamp}] ${level.toUpperCase()}: ${message}`;
        if (Object.keys(metadata as object).length !== 0) {
          msg += " - " + JSON.stringify(metadata);
        }
        return msg;
      })
    ),
    transports: [
      new transports.Console({ level: logLevel, handleExceptions: true }),
    ],
    exitOnError: false,
  });

  return logger;
}
