const express = require("express");
const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");
const WholesaleEnquiry = require("../models/WholesaleEnquiry");
const { requireUser, requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.post("/", async (req, res) => {
    try {
        const { customerName, customerEmail, customerPhone, shippingAddress, items, paymentMethod, userId } = req.body;
        if (!customerName || !customerEmail || !customerPhone || !shippingAddress?.street || !items?.length) {
            return res.status(400).json({ success: false, message: "Please fill all delivery details." });
        }

        let totalAmount = 0;
        const verifiedItems = [];

        for (const item of items) {
            const dbProduct = await Product.findById(item._id || item.product);
            if (!dbProduct) continue;
            const qty = Math.max(1, Number(item.quantity) || 1);
            totalAmount += dbProduct.price * qty;

            verifiedItems.push({
                product: dbProduct._id,
                name: dbProduct.name,
                price: dbProduct.price,
                quantity: qty,
                image: dbProduct.image,
                metal: dbProduct.metal,
                diamondCarat: dbProduct.diamondCarat
            });

            if (dbProduct.stock >= qty) {
                dbProduct.stock -= qty;
                await dbProduct.save();
            }
        }

        const orderNumber = `RDJ-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

        const order = await Order.create({
            orderNumber,
            user: userId || null,
            customerName: customerName.trim(),
            customerEmail: customerEmail.trim().toLowerCase(),
            customerPhone: customerPhone.trim(),
            shippingAddress,
            items: verifiedItems,
            totalAmount,
            paymentMethod: paymentMethod || "COD",
            paymentStatus: paymentMethod === "Online / UPI / Card" ? "Paid" : "Pending"
        });

        res.status(201).json({ success: true, message: "Order placed.", order });
    } catch {
        res.status(500).json({ success: false, message: "Order placement failed." });
    }
});

router.get("/my-orders", requireUser, async (req, res) => {
    try {
        const orders = await Order.find({
            $or: [{ user: req.account._id }, { customerEmail: req.account.email }]
        }).sort({ createdAt: -1 });
        res.json({ success: true, orders });
    } catch {
        res.status(500).json({ success: false, message: "Failed to fetch orders." });
    }
});

router.post("/wholesale", async (req, res) => {
    try {
        const { businessName, contactPerson, email, phone, city, gstNumber, estimatedQuantity, message } = req.body;
        if (!businessName || !contactPerson || !email || !phone || !city) {
            return res.status(400).json({ success: false, message: "Please complete required business fields." });
        }
        const enquiry = await WholesaleEnquiry.create({
            businessName, contactPerson, email, phone, city, gstNumber, estimatedQuantity, message
        });
        res.status(201).json({ success: true, message: "Wholesale enquiry submitted.", enquiry });
    } catch {
        res.status(500).json({ success: false, message: "Failed to submit enquiry." });
    }
});

router.get("/admin/overview", requireAdmin, async (req, res) => {
    try {
        const [orders, enquiries, customers] = await Promise.all([
            Order.find().sort({ createdAt: -1 }),
            WholesaleEnquiry.find().sort({ createdAt: -1 }),
            User.find().select("-password").sort({ createdAt: -1 })
        ]);
        const totalRevenue = orders.filter(o => o.orderStatus !== "Cancelled").reduce((sum, o) => sum + o.totalAmount, 0);
        res.json({ success: true, totalRevenue, orders, enquiries, customers });
    } catch {
        res.status(500).json({ success: false, message: "Failed to load overview." });
    }
});

router.put("/admin/order/:id", requireAdmin, async (req, res) => {
    try {
        const order = await Order.findByIdAndUpdate(req.params.id, { orderStatus: req.body.orderStatus }, { new: true });
        res.json({ success: true, order });
    } catch {
        res.status(400).json({ success: false, message: "Status update failed." });
    }
});

router.put("/admin/wholesale/:id", requireAdmin, async (req, res) => {
    try {
        const enquiry = await WholesaleEnquiry.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
        res.json({ success: true, enquiry });
    } catch {
        res.status(400).json({ success: false, message: "Status update failed." });
    }
});

module.exports = router;
