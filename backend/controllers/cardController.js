import Card from "../models/Card.js";
import { parseBusinessCard } from "../utils/ocrParser.js";

// @desc Get all scanned cards
export const getCards = async (req, res) => {
  try { 
    res.json(await Card.find().sort({ createdAt: -1 })); 
  } catch (err) { 
    res.status(500).json({ error: err.message }); 
  }
};

// @desc Upload and OCR scan a card
export const uploadCard = async (req, res) => {
  try {
    if (!req.files || !req.files.front) {
      return res.status(400).json({ error: "Front image is required" });
    }
    const frontPath = req.files.front[0].path;
    const extractedData = await parseBusinessCard(frontPath);

    const card = await Card.create({
      ...extractedData,
      status: "Lead",
      owner: "Sarah Chen",
      createdAt: new Date()
    });
    res.json(card);
  } catch (err) {
    res.status(500).json({ error: "OCR processing failed" });
  }
};

export const updateCard = async (req, res) => {
  try { 
    res.json(await Card.findByIdAndUpdate(req.params.id, req.body, { new: true })); 
  } catch (err) { 
    res.status(500).json({ error: err.message }); 
  }
};

export const deleteCard = async (req, res) => {
  try {
    await Card.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (err) { 
    res.status(500).json({ error: err.message }); 
  }
};