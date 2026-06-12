import express from "express";
import { addWeightLog, getWeightLogs, getWeeklyAverages } from "../controllers/progress.controller";
import { authMiddleware } from "../middleware/authMiddleware";

const router = express.Router();

router.use(authMiddleware);

router.post("/weight", addWeightLog);
router.get("/weight", getWeightLogs);
router.get("/weekly-averages", getWeeklyAverages);

export default router;
