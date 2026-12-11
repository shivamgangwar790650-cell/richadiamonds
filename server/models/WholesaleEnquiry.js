const mongoose = require("mongoose");

const wholesaleSchema = new mongoose.Schema({
    businessName: { type: String, required: true, trim: true },
    contactPerson: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    gstNumber: { type: String, trim: true, default: "" },
    estimatedQuantity: { type: String, default: "10-25 pieces" },
    message: { type: String, trim: true, default: "" },
    status: { type: String, enum: ["New", "Contacted", "Quoted", "Closed"], default: "New" }
}, { timestamps: true });

module.exports = mongoose.model("WholesaleEnquiry", wholesaleSchema);
