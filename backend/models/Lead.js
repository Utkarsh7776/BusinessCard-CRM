import mongoose from "mongoose";

const leadSchema = new mongoose.Schema({
  name: String,
  company: String,
  jobTitle: String,
  email: String,
  phone: String,
  leadSource: {
    type: String,
    enum: ["Business Card", "Referral", "Event"],
    default: "Business Card"
  },
  website: String,
  address: String,
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedTo: {
    type: String,
    default: ''
  },
  field: {
    type: String,
    default: ''
  },
  priority: {
    type: String,
    enum: ["High", "Medium", "Low"],
    default: "Medium"
  },
  status: {
    type: String,
    enum: ["Not Contacted", "Contacted", "In Progress", "Closed"],
    default: "Not Contacted"
  },
  stage: {
    type: String,
    enum: ["New Leads", "Contacted", "Qualified", "Proposal Sent", "Negotiation", "Won", "Lost"],
    default: "New Leads"
  },
  score: {
    type: Number,
    default: 50
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  cardId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Card",
    default: null
  }
});

export default mongoose.model("Lead", leadSchema);
