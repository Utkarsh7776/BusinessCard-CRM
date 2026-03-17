import express from "express";
import {
  convertToLead,
  getLeads,
  updateLead,
  deleteLead
} from "../controllers/leadController.js";
import Lead from "../models/Lead.js";

import { auth } from "../middleware/auth.js";

const router = express.Router();
router.use(auth); // Protect all lead routes

router.post("/convert/:id", convertToLead);
router.get("/", getLeads);
router.put("/:id", updateLead);
router.delete("/:id", deleteLead);

router.post("/", async (req, res) => {
  try {
    const lead = await Lead.create(req.body);
    res.json(lead);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
