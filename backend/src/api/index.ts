import express from "express";
import bodyParser from "body-parser";
import authRouter from "./auth.js";
import skillsRouter from "./skills.js";
import reviewsRouter from "./reviews.js";
import testRouter from "./test.js";
import assistRouter from "./assist.js";

const router = express.Router();
router.use(bodyParser.json({ limit: "2mb" }));

router.get("/ping", (_req, res) => {
  res.json({
    status: "ok",
    service: "skill-manager",
    timestamp: new Date().toISOString(),
  });
});

router.use("/api/auth", authRouter);
router.use("/api/skills/test-agent", testRouter);
router.use("/api/skills/assist", assistRouter);
router.use("/api/skills", skillsRouter);
router.use("/api/reviews", reviewsRouter);

export default router;
