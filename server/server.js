require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const paymentRoutes = require("./routes/paymentRoutes");

const app = express();
app.set("trust proxy", 1);
connectDB();

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
const allowedOrigins = [
    ...(process.env.CLIENT_URL || "").split(",").map(u => u.trim().replace(/\/$/, "")),
    "https://richadiamonds.com",
    "https://www.richadiamonds.com",
    "http://localhost:5173"
].filter(Boolean);

app.use(cors({
    origin: (origin, cb) => {
        if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ""))) return cb(null, true);
        return cb(null, false);
    },
    credentials: true
}));
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());
app.use("/uploads", express.static("uploads"));

app.use("/api", rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    message: { success: false, message: "Too many requests. Try again later." }
}));

app.get("/api/health", (req, res) => {
    const connected = mongoose.connection.readyState === 1;
    res.status(connected ? 200 : 503).json({
        success: connected,
        server: "running",
        database: connected ? "connected" : "disconnected"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payment", paymentRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Richa Diamond Server running on http://localhost:${PORT}`));

