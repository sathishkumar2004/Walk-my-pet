const admin = require("../firebaseAdmin");
const User = require("../models/User");

// Login / upsert user based on Firebase token
const loginUser = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    console.log('🔐 Received Authorization header:', authHeader);
    const idToken = authHeader && authHeader.split(' ')[1];
    if (!idToken) {
      console.warn('⚠️ No token provided in login request');
      return res.status(401).json({ success: false, message: 'No token provided' });
    }

    // Verify Firebase token
    const decoded = await admin.auth().verifyIdToken(idToken);
    console.log('🔑 Decoded token UID:', decoded.uid);

    const uid = decoded.uid || decoded.sub;
    const phone = decoded.phone_number || null;
    const email = decoded.email || null;
    // Prefer name from request body, fall back to token's name
    const requestName = req.body?.name;
    const displayName = requestName || decoded.name || null;

    // Upsert user – use $set to store fields on both insert & update
    const user = await User.findOneAndUpdate(
      { firebaseUid: uid },
      {
        $set: {
          firebaseUid: uid,
          phone,
          email,
          displayName,
          role: req.body?.role || 'user',
        },
      },
      { new: true, upsert: true }
    );

    console.log('✅ User upserted:', user);
    return res.status(200).json({ success: true, user });
  } catch (err) {
    console.error('Auth Error:', err);
    return res.status(401).json({ success: false, message: err.message || 'Invalid or expired token' });
  }
};

const getProfile = async (req, res) => {
    try {
        const uid = req.user.uid;
        const user = await User.findOne({ firebaseUid: uid });
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        return res.status(200).json({ success: true, user });
    } catch (err) {
        console.error('Get Profile Error:', err);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

const updateProfile = async (req, res) => {
    try {
        const uid = req.user.uid;
        const { displayName, phone, email, address } = req.body;

        const user = await User.findOneAndUpdate(
            { firebaseUid: uid },
            {
                $set: {
                    displayName,
                    phone,
                    email,
                    address,
                },
            },
            { new: true, upsert: true }
        );

        console.log('🗂️ Updated user profile:', user);
        return res.status(200).json({ success: true, user });
    } catch (err) {
        console.error('Update Profile Error:', err);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { loginUser, getProfile, updateProfile };
