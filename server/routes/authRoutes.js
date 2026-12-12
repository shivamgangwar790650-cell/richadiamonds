const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { requireUser } = require("../middleware/auth");

const router = express.Router();

const createToken = (user) => jwt.sign({ id: user._id, accountType: "user" }, (process.env.JWT_SECRET || "richa_diamond_fallback_jwt_secret_key_2026_secure"), { expiresIn: "1d" });

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 24 * 60 * 60 * 1000
};

router.post("/register", async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: "Name, email and password are required." });
        }
        if (password.length < 8) {
            return res.status(400).json({ success: false, message: "Password must be at least 8 characters." });
        }
        const normalizedEmail = email.trim().toLowerCase();
        const existing = await User.findOne({ email: normalizedEmail });
        if (existing) {
            return res.status(409).json({ success: false, message: "Account with this email already exists." });
        }
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password,
            phone: phone?.trim() || ""
        });
        const token = createToken(user);
        res.cookie("user_token", token, cookieOptions);
        res.status(201).json({
            token,
            success: true,
            message: "Registration successful.",
            user: { id: user._id, name: user.name, email: user.email, phone: user.phone }
        });
    } catch (err) { console.error("AUTH ERROR:", err); res.status(500).json({ success: false, message: "Registration failed. (" + err.message + ")" });
    }
});

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Email and password are required." });
        }
        const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
        if (!user || !user.isActive || !(await user.comparePassword(password))) {
            return res.status(401).json({ success: false, message: "Invalid email or password." });
        }
        const token = createToken(user);
        res.cookie("user_token", token, cookieOptions);
        res.json({
            token,
            success: true,
            message: "Login successful.",
            user: { id: user._id, name: user.name, email: user.email, phone: user.phone }
        });
    } catch (err) { console.error("AUTH ERROR:", err); res.status(500).json({ success: false, message: "Login failed. (" + err.message + ")" });
    }
});

router.get("/me", requireUser, (req, res) => {
    res.json({
        success: true,
        user: { id: req.account._id, name: req.account.name, email: req.account.email, phone: req.account.phone }
    });
});

router.post("/logout", (req, res) => {
    res.clearCookie("user_token", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: process.env.NODE_ENV === "production" ? "none" : "lax" });
    res.json({ success: true, message: "Logged out." });
});

module.exports = router;


