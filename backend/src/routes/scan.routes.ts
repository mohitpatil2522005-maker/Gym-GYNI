import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware";
import { scanFood } from "../controllers/scan.controller";

const router = Router();

router.use(authMiddleware);
router.post("/food", scanFood);

export default router;
