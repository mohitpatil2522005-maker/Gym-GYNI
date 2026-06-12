import express from "express";
import { getGroups, joinGroup, seedGroups } from "../controllers/group.controller";
import { authMiddleware } from "../middleware/authMiddleware";

const router = express.Router();

router.get("/seed", seedGroups); // Public route to seed DB easily

router.use(authMiddleware);
router.get("/", getGroups);
router.post("/:id/join", joinGroup);

export default router;
