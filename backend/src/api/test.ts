import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { testSkill } from "../controllers/testController.js";

const router = Router();

router.use(authenticate as any);
router.post("/", testSkill as any);

export default router;
