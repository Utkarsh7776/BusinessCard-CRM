import express from "express";
import { uploadCard } from "../controllers/cardController.js";
import multer from "multer";
import { updateCard, deleteCard } from "../controllers/cardController.js";


const router = express.Router();
const upload = multer({ dest: "uploads/" });
router.put("/:id", updateCard);
router.delete("/:id", deleteCard);
router.post("/upload", upload.fields([{ name: "front" }, { name: "back" }]), uploadCard);

export default router;