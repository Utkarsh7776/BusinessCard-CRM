import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { MONGO_URI } from "./config.js";

// ✏️ Change these to your desired demo credentials
const DEMO_EMAIL = "demo@crm.com";
const DEMO_PASSWORD = "demo1234";

async function seedUser() {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    const db = mongoose.connection.db;
    const usersCollection = db.collection("users");

    // Check if user already exists
    const existing = await usersCollection.findOne({ email: DEMO_EMAIL });
    if (existing) {
        console.log(`User "${DEMO_EMAIL}" already exists. Skipping.`);
        await mongoose.disconnect();
        return;
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 10);

    // Insert the user
    await usersCollection.insertOne({
        email: DEMO_EMAIL,
        password: hashedPassword,
        isPremium: false,
        createdAt: new Date(),
    });

    console.log(`✅ Demo user created!`);
    console.log(`   Email:    ${DEMO_EMAIL}`);
    console.log(`   Password: ${DEMO_PASSWORD}`);

    await mongoose.disconnect();
}

seedUser().catch((err) => {
    console.error("Error seeding user:", err);
    process.exit(1);
});
