import express from "express";
import {
  convertToLead,
  getLeads,
  updateLead
} from "../controllers/leadController.js";

const router = express.Router();

router.post("/convert/:id", convertToLead);
router.get("/", getLeads);
router.put("/:id", updateLead);

router.post("/", async (req, res) => {
  const lead = await Lead.create(req.body);
  res.json(lead);
});
export default router;
