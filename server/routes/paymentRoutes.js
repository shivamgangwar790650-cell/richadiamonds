const express = require("express");
const crypto = require("crypto");
const Razorpay = require("razorpay");
const Product = require("../models/Product");
const Order = require("../models/Order");

const router = express.Router();

const getRazorpayInstance = () => {
    const keyId = process.env.RAZORPAY_KEY_ID?.trim().replace(/^["']|["']$/g, "");
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim().replace(/^["']|["']$/g, "");
    if (!keyId || !keySecret || keyId.includes("your_key_id")) {
        return null;
    }
    return new Razorpay({ key_id: keyId, key_secret: keySecret });
};

router.post("/create-order", async (req, res) => {
    try {
        const { items } = req.body;
        if (!items?.length) {
            return res.status(400).json({ success: false, message: "Shopping bag is empty." });
        }

        const rzp = getRazorpayInstance();
        if (!rzp) {
            return res.status(400).json({
                success: false,
                message: "Razorpay API keys missing in server/.env."
            });
        }

        let totalAmount = 0;
        for (const item of items) {
            const dbProduct = await Product.findById(item._id || item.product);
            if (dbProduct) {
                totalAmount += dbProduct.price * Math.max(1, Number(item.quantity) || 1);
            }
        }

        if (totalAmount <= 0) {
            return res.status(400).json({ success: false, message: "Invalid cart items. Refresh page and try again." });
        }

        const rzpOrder = await rzp.orders.create({
            amount: Math.round(totalAmount * 100),
            currency: "INR",
            receipt: `rcpt_${Date.now()}`
        });

        res.json({
            success: true,
            keyId: process.env.RAZORPAY_KEY_ID.trim().replace(/^["']|["']$/g, ""),
            order: rzpOrder,
            amount: totalAmount
        });
    } catch (error) {
        const rzpErr = error?.error?.description || error?.message || "Failed to initiate Razorpay order.";
        console.error("Razorpay Create Order Error:", error);
        res.status(500).json({ success: false, message: rzpErr });
    }
});

router.post("/verify", async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            orderDetails
        } = req.body;

        const keySecret = process.env.RAZORPAY_KEY_SECRET.trim().replace(/^["']|["']$/g, "");
        const body = `${razorpay_order_id}|${razorpay_payment_id}`;
        const expectedSignature = crypto
            .createHmac("sha256", keySecret)
            .update(body)
            .digest("hex");

        if (expectedSignature !== razorpay_signature) {
            return res.status(400).json({ success: false, message: "Payment signature verification failed." });
        }

        let totalAmount = 0;
        const verifiedItems = [];

        for (const item of orderDetails.items) {
            const dbProduct = await Product.findById(item._id || item.product);
            if (!dbProduct) continue;
            const qty = Math.max(1, Number(item.quantity) || 1);
            totalAmount += dbProduct.price * qty;

            verifiedItems.push({
                product: dbProduct._id,
                name: dbProduct.name,
                price: dbProduct.price,
                quantity: qty,
                selectedSize: item.selectedSize || "Standard",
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
            user: orderDetails.userId || null,
            customerName: orderDetails.customerName.trim(),
            customerEmail: orderDetails.customerEmail.trim().toLowerCase(),
            customerPhone: orderDetails.customerPhone.trim(),
            shippingAddress: orderDetails.shippingAddress,
            items: verifiedItems,
            totalAmount,
            paymentMethod: "Online / UPI / Card",
            paymentStatus: "Paid",
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: razorpay_payment_id,
            orderStatus: "Confirmed"
        });

        res.status(201).json({ success: true, message: "Payment verified & order confirmed.", order });
    } catch (error) {
        res.status(500).json({ success: false, message: "Order verification error." });
    }
});

module.exports = router;
