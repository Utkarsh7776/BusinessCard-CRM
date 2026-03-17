import Lead from "../models/Lead.js";
import Card from "../models/Card.js";

export const convertToLead = async (req, res) => {
  try {
    const card = await Card.findOne({ _id: req.params.id, owner: req.user.id });
    if (!card || card.converted) {
      return res.status(400).json({ error: "Card not found, unauthorized, or already converted" });
    }

    const lead = await Lead.create({
      name: card.name,
      company: card.company,
      jobTitle: card.jobTitle,
      email: card.email,
      phone: card.phone,
      website: card.website,
      address: card.address,
      owner: card.owner || '',
      assignedTo: card.assignedTo || '',
      leadSource: "Business Card",
      field: card.field || '',
      priority: "Medium",
      status: "Not Contacted",
      cardId: card._id
    });

    card.converted = true;
    await card.save();

    res.json(lead);
  } catch (err) {
    console.error("Error converting to lead:", err);
    res.status(500).json({ error: err.message });
  }
};

export const getLeads = async (req, res) => {
  try {
    res.json(await Lead.find().populate('owner', 'email'));
  } catch (err) {
    console.error("Error fetching leads:", err);
    res.status(500).json({ error: err.message });
  }
};


export const updateLead = async (req, res) => {
  try {
    const lead = await Lead.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      req.body,
      { new: true }
    );
    if (!lead) return res.status(404).json({ error: "Lead not found or unauthorized" });

    // Sync back to Card: Try by cardId first, then by email
    let cardSyncQuery = lead.cardId ? { _id: lead.cardId } : { email: lead.email };

    const syncData = {
      name: lead.name,
      company: lead.company,
      jobTitle: lead.jobTitle,
      email: lead.email,
      phone: lead.phone,
      website: lead.website,
      address: lead.address,
      owner: lead.owner,
      assignedTo: lead.assignedTo,
      field: lead.field
    };

    await Card.findOneAndUpdate(cardSyncQuery, syncData);

    res.json(lead);
  } catch (err) {
    console.error("Error updating lead:", err);
    res.status(500).json({ error: err.message });
  }
};

export const deleteLead = async (req, res) => {
  try {
    const deleted = await Lead.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
    if (!deleted) return res.status(404).json({ error: "Lead not found or unauthorized" });
    res.json({ message: "Lead deleted" });
  } catch (err) {
    console.error("Error deleting lead:", err);
    res.status(500).json({ error: err.message });
  }
};
