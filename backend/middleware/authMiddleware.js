// backend/middleware/authMiddleware.js
const admin = require("../firebaseAdmin");

const verifyToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith("Bearer ")) {
            return res.status(401).json({ success: false, message: "No token" });
        }

        const token = authHeader.split(" ")[1];
        const decoded = await admin.auth().verifyIdToken(token);
        // DEBUG – you’ll see the UID in the server console
        console.log("✅ Verified UID:", decoded.uid);
        req.user = decoded; // attach to request for controller
        next();
    } catch (err) {
        console.error("❌ Token verification error:", err);
        res.status(401).json({ success: false, message: "Invalid token" });
    }
};

module.exports = { verifyToken };
