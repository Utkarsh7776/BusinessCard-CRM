import express from "express";
import { auth } from "../middleware/auth.js";
import { sendBroadcast } from "../controllers/broadcastController.js";

const router = express.Router();

router.post("/", auth, sendBroadcast);

export default router;
