import express from "express";
import cors from "cors";
import morgan from "morgan";
import apiRouter from "./api/index.js";

const app = express();
app.set("x-powered-by", false);

app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));
app.use(morgan("dev"));
app.use("/", apiRouter);

app.get("*", (_req, res) => {
  res.status(404).json({ error: "Not Found" });
});

export default app;
