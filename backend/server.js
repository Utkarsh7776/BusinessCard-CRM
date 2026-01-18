import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { MONGO_URI } from "./config.js";
import cardRoutes from "./routes/cardRoutes.js";
import leadRoutes from "./routes/leadRoutes.js";

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("MongoDB connected"))
.catch(err => console.error("MongoDB connection error:", err));

app.use("/api/cards", cardRoutes);
app.use("/api/leads", leadRoutes);

app.listen(5000, () => console.log("Server running on port 5000"));
