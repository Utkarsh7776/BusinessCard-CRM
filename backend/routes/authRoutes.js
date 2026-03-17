import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { JWT_SECRET } from "../config.js";

const router = express.Router();

// Register a new user (This can be called by your main website's backend)
router.post("/register", async (req, res) => {
    const { email, password, isPremium } = req.body;
    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ error: "User already exists" });

        const user = new User({ email, password, isPremium });
        await user.save();
        res.status(201).json({ message: "User created successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Login
router.post("/login", async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const token = jwt.sign({ id: user._id, email: user.email, isPremium: user.isPremium }, JWT_SECRET, {
            expiresIn: "1d",
        });

        res.json({ token, user: { id: user._id, email: user.email, isPremium: user.isPremium } });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
