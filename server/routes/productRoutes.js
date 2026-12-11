const express = require("express");
const multer = require("multer");
const path = require("path");
const Product = require("../models/Product");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, "uploads/"),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, `jewel-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowed = /jpeg|jpg|png|webp/;
        if (allowed.test(path.extname(file.originalname).toLowerCase()) && allowed.test(file.mimetype)) {
            return cb(null, true);
        }
        cb(new Error("Only JPG, PNG, and WEBP images are allowed."));
    }
});

router.get("/", async (req, res) => {
    try {
        const { category, search } = req.query;
        const filter = { isActive: true };
        if (category && category !== "All") filter.category = category;
        if (search && search.trim()) filter.name = { $regex: search.trim(), $options: "i" };
        const products = await Product.find(filter).sort({ createdAt: -1 });
        res.json({ success: true, products });
    } catch {
        res.status(500).json({ success: false, message: "Failed to fetch products." });
    }
});

router.post("/upload", requireAdmin, upload.single("image"), (req, res) => {
    if (!req.file) return res.status(400).json({ success: false, message: "No image uploaded." });
    const imageUrl = `http://localhost:${process.env.PORT || 5000}/uploads/${req.file.filename}`;
    res.json({ success: true, imageUrl });
});

router.get("/admin/all", requireAdmin, async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.json({ success: true, products });
    } catch {
        res.status(500).json({ success: false, message: "Failed to fetch catalog." });
    }
});

router.post("/", requireAdmin, async (req, res) => {
    try {
        const { name, category, price, wholesalePrice, minWholesaleQty, metal, diamondCarat, stock, tag, image, description } = req.body;
        if (!name || !price || !image) {
            return res.status(400).json({ success: false, message: "Name, price, and image are required." });
        }
        const product = await Product.create({
            name: name.trim(),
            category: category || "Diamond Rings",
            price: Number(price),
            wholesalePrice: Number(wholesalePrice) || 0,
            minWholesaleQty: Number(minWholesaleQty) || 5,
            metal: metal || "18K Rose Gold",
            diamondCarat: diamondCarat || "0.50 ct VVS-EF",
            stock: Number(stock) >= 0 ? Number(stock) : 10,
            tag: tag || "NEW ARRIVAL",
            image: image.trim(),
            description: description?.trim() || "IGI-certified natural diamond jewellery crafted in BIS hallmarked gold."
        });
        res.status(201).json({ success: true, message: "Jewellery published.", product });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

router.put("/:id", requireAdmin, async (req, res) => {
    try {
        const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!updated) return res.status(404).json({ success: false, message: "Product not found." });
        res.json({ success: true, message: "Product updated.", product: updated });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

router.delete("/:id", requireAdmin, async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: "Product deleted." });
    } catch {
        res.status(500).json({ success: false, message: "Delete failed." });
    }
});

module.exports = router;
