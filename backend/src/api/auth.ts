import { Router } from "express";
import { login, me } from "../controllers/authController.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.post("/login", login as any);
router.get("/me", authenticate as any, me as any);

export default router;
