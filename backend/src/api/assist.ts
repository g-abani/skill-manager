import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { assistSkillWriting } from "../controllers/assistController.js";

const router = Router();

router.use(authenticate as any);
router.post("/", assistSkillWriting as any);

export default router;
