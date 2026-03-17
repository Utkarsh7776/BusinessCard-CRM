import mongoose from "mongoose";

const cardSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  company: String,
  jobTitle: String,
  website: String,
  address: String,
  rawText: String,
  field: { type: String, default: '' },
  status: { type: String, enum: ['Lead', 'Contact', 'Customer'], default: 'Lead' },
  source: { type: String, default: 'Business Card Scan' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedTo: { type: String, default: '' },
  converted: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  comment: { type: String, default: '' }
});

export default mongoose.model("Card", cardSchema);
