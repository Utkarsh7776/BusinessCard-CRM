import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { MONGO_URI } from "./config.js";
import cardRoutes from "./routes/cardRoutes.js";
import leadRoutes from "./routes/leadRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import broadcastRoutes from "./routes/broadcastRoutes.js";

const app = express();
app.use(cors({
  origin: process.env.FRONTEND_URL || "*",
  credentials: true
}));
app.use(express.json());

// Connect to MongoDB
mongoose.connect(MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB connection error:", err));

app.use("/api/auth", authRoutes);
app.use("/api/cards", cardRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/broadcast", broadcastRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => console.log(`Server running on port ${PORT}`));
