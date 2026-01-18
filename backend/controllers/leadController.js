import Lead from "../models/Lead.js";
import Card from "../models/Card.js";

export const convertToLead = async (req, res) => {
  try {
    const card = await Card.findById(req.params.id);
    if (!card || card.converted) {
      return res.status(400).json({ error: "Card not found or already converted" });
    }

    const lead = await Lead.create({
      name: card.name,
      company: card.company,
      jobTitle: card.jobTitle,
      email: card.email,
      phone: card.phone,
      leadSource: "Business Card",
      priority: "Medium",
      status: "Not Contacted"
    });

    card.converted = true;
    await card.save();

    res.json(lead);
  } catch (err) {
    console.error("Error converting to lead:", err);
    res.status(500).json({ error: err.message });
  }
};

export const getLeads = async (_, res) => {
  try {
    res.json(await Lead.find());
  } catch (err) {
    console.error("Error fetching leads:", err);
    res.status(500).json({ error: err.message });
  }
};

export const updateLead = async (req, res) => {
  try {
    const lead = await Lead.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(lead);
  } catch (err) {
    console.error("Error updating lead:", err);
    res.status(500).json({ error: err.message });
  }
};
