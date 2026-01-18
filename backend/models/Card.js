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
  converted: { type: Boolean, default: false }
});

export default mongoose.model("Card", cardSchema);
