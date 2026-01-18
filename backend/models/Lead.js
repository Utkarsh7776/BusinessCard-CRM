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
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model("Lead", leadSchema);
