const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Admin = require("../models/Admin");

const authenticate = (model, cookieName, expectedRole = null) => {
    return async (req, res, next) => {
        try {
            const token = req.cookies?.[cookieName] ||
                req.headers.authorization?.replace(/^Bearer\s+/i, "");

            if (!token) {
                return res.status(401).json({ success: false, message: "Authentication required." });
            }

            const decoded = jwt.verify(token, (process.env.JWT_SECRET || "richa_diamond_fallback_jwt_secret_key_2026_secure"));
            if (decoded.accountType !== model.modelName.toLowerCase()) {
                return res.status(403).json({ success: false, message: "Invalid account type." });
            }

            const account = await model.findById(decoded.id);
            if (!account || !account.isActive) {
                return res.status(401).json({ success: false, message: "Account unavailable." });
            }

            if (expectedRole && account.role !== expectedRole && account.role !== "superadmin") {
                return res.status(403).json({ success: false, message: "Insufficient permissions." });
            }

            req.account = account;
            next();
        } catch {
            return res.status(401).json({ success: false, message: "Invalid or expired session." });
        }
    };
};

module.exports = {
    requireUser: authenticate(User, "user_token"),
    requireAdmin: authenticate(Admin, "admin_token"),
    requireSuperAdmin: authenticate(Admin, "admin_token", "superadmin")
};
