require("dotenv").config();
const mongoose = require("mongoose");
const readline = require("readline");
const Admin = require("../models/Admin");

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise(res => rl.question(q, res));

async function createAdmin() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const name = (await ask("Admin Name: ")).trim();
        const email = (await ask("Admin Email: ")).trim().toLowerCase();
        const password = await ask("Admin Password (min 12 chars): ");

        if (name.length < 2 || !email.includes("@") || password.length < 12) {
            throw new Error("Invalid name, email, or password (must be 12+ characters).");
        }
        const exists = await Admin.findOne({ email });
        if (exists) throw new Error("Admin email already exists.");

        const admin = await Admin.create({ name, email, password, role: "superadmin" });
        console.log("\nSuperadmin created successfully:", admin.email);
    } catch (err) {
        console.error("\nError:", err.message);
    } finally {
        rl.close();
        await mongoose.disconnect();
    }
}
createAdmin();
