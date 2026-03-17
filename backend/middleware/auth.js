import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config.js";

export const auth = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "No token provided. Please login." });
    }

    const token = authHeader.split(" ")[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = { id: decoded.id, email: decoded.email, isPremium: decoded.isPremium };
        next();
    } catch (err) {
        return res.status(401).json({ error: "Invalid or expired token. Please login again." });
    }
};

