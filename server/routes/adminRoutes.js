const express = require("express");
const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");
const Admin = require("../models/Admin");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

const adminLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: { success: false, message: "Too many login attempts. Try again later." }
});

const createToken = (admin) => jwt.sign({ id: admin._id, accountType: "admin" }, (process.env.JWT_SECRET || "richa_diamond_fallback_jwt_secret_key_2026_secure"), { expiresIn: "8h" });

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 8 * 60 * 60 * 1000
};

router.post("/login", adminLimiter, async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Email and password are required." });
        }
        const admin = await Admin.findOne({ email: email.trim().toLowerCase() }).select("+password");
        if (!admin || !admin.isActive || !(await admin.comparePassword(password))) {
            return res.status(401).json({ success: false, message: "Invalid admin credentials." });
        }
        const token = createToken(admin);
        res.cookie("admin_token", token, cookieOptions);
        res.json({
            token,
            success: true,
            message: "Admin login successful.",
            admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role }
        });
    } catch (err) { console.error("AUTH ERROR:", err); res.status(500).json({ success: false, message: "Admin login failed. (" + err.message + ")" });
    }
});

router.get("/me", requireAdmin, (req, res) => {
    res.json({
        success: true,
        admin: { id: req.account._id, name: req.account.name, email: req.account.email, role: req.account.role }
    });
});

router.post("/logout", (req, res) => {
    res.clearCookie("admin_token", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: process.env.NODE_ENV === "production" ? "none" : "lax" });
    res.json({ success: true, message: "Admin logged out." });
});

module.exports = router;


