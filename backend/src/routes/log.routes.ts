import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware";
import { getDailyLogs, addLog } from "../controllers/log.controller";

const router = Router();

router.use(authMiddleware);

router.get("/daily", getDailyLogs);
router.post("/", addLog);

export default router;
