const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, maxlength: 120 },
    category: {
        type: String,
        required: true,
        enum: ["Diamond Rings", "Necklaces", "Earrings", "Bracelets"],
        default: "Diamond Rings"
    },
    price: { type: Number, required: true, min: 0 },
    wholesalePrice: { type: Number, default: 0, min: 0 },
    minWholesaleQty: { type: Number, default: 5, min: 1 },
    metal: { type: String, default: "18K Rose Gold", trim: true },
    diamondCarat: { type: String, default: "0.50 ct VVS-EF", trim: true },
    stock: { type: Number, default: 10, min: 0 },
    tag: {
        type: String,
        enum: ["BESTSELLER", "NEW ARRIVAL", "EXCLUSIVE", "POPULAR", "NONE"],
        default: "NEW ARRIVAL"
    },
    image: { type: String, required: true, trim: true },
    description: {
        type: String,
        default: "IGI-certified natural diamond jewellery crafted in BIS hallmarked gold.",
        trim: true
    },
    isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);
