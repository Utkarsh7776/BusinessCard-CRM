import express from "express";
import { getCards, uploadCard, updateCard, deleteCard } from "../controllers/cardController.js";
import multer from "multer";

import { auth } from "../middleware/auth.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

router.use(auth); // Protect all card routes

router.get("/", getCards);
router.put("/:id", updateCard);
router.delete("/:id", deleteCard);
router.post("/upload", upload.fields([{ name: "front" }, { name: "back" }]), uploadCard);

export default router;