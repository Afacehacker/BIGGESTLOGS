const crypto = require('crypto');
const User = require('../models/User');
const BlockedIP = require('../models/BlockedIP');
const jwt = require('jsonwebtoken');
const { getClientIp, isPrivateIp } = require('../utils/ipHelper');
const sendAdminNotification = require('../utils/sendEmail');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Auth user & get token
// @route   POST /api/users/login
const authUser = async (req, res) => {
    const { email, password } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }) || await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
        user.lastIp = getClientIp(req);
        await user.save();
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin,
            balance: user.balance,
            token: generateToken(user._id),
        });
    } else {
        res.status(401).json({ message: 'Invalid email or password' });
    }
};

// @desc    Register a new user
// @route   POST /api/users
const registerUser = async (req, res) => {
    const { name, email, password } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const userExists = await User.findOne({ email: normalizedEmail });

    if (userExists) {
        return res.status(400).json({ message: 'User already exists' });
    }
    if (!password || String(password).length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const user = await User.create({
        name: String(name || '').trim(),
        email: normalizedEmail,
        password,
        lastIp: getClientIp(req)
    });

    if (user) {
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin,
            balance: user.balance,
            token: generateToken(user._id),
        });
    } else {
        res.status(400).json({ message: 'Invalid user data' });
    }
};

// @desc    Request password reset code
// @route   POST /api/users/forgot-password
const forgotPassword = async (req, res) => {
    const normalizedEmail = String(req.body.email || '').trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
        // Avoid user enumeration, still respond clearly
        return res.json({ message: 'If an account matches that email, a 6-digit reset code has been sent.' });
    }

    const resetCode = String(crypto.randomInt(100000, 999999));
    user.resetPasswordToken = crypto.createHash('sha256').update(resetCode).digest('hex');
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000; // 15 minutes
    await user.save();

    const sent = await sendAdminNotification.sendEmail(
        user.email,
        'BIGGESTLOGS Password Reset Code',
        `Hello ${user.name},\n\nYour password reset code is: ${resetCode}\n\nThis code expires in 15 minutes. If you did not request a password reset, please ignore this email.`
    );

    if (!sent) {
        return res.status(503).json({
            message: 'Email service is currently unavailable. Please contact support on Telegram to reset your password.'
        });
    }

    res.json({ message: 'A 6-digit reset code has been sent to your email.' });
};

// @desc    Reset password with code
// @route   POST /api/users/reset-password
const resetPassword = async (req, res) => {
    const normalizedEmail = String(req.body.email || '').trim().toLowerCase();
    const { code, newPassword } = req.body;

    if (!code || !newPassword || String(newPassword).length < 6) {
        return res.status(400).json({ message: 'Valid reset code and a password of at least 6 characters are required.' });
    }

    const hashedCode = crypto.createHash('sha256').update(String(code).trim()).digest('hex');
    const user = await User.findOne({
        email: normalizedEmail,
        resetPasswordToken: hashedCode,
        resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
        return res.status(400).json({ message: 'Invalid or expired reset code.' });
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: 'Password reset successful! You can now log in.' });
};

// @desc    Change password for logged-in user
// @route   PUT /api/users/change-password
const changePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }
    if (!(await user.matchPassword(currentPassword))) {
        return res.status(400).json({ message: 'Current password is incorrect' });
    }
    if (!newPassword || String(newPassword).length < 6) {
        return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password updated successfully' });
};

// @desc    Get user profile
// @route   GET /api/users/profile
const getUserProfile = async (req, res) => {
    const user = await User.findById(req.user._id);

    if (user) {
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin,
            balance: user.balance,
        });
    } else {
        res.status(404).json({ message: 'User not found' });
    }
};

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res) => {
    const users = await User.find({}).select('-password -resetPasswordToken -resetPasswordExpires').sort({ createdAt: -1 });
    res.json(users);
};

// @desc    Update user balance/info
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = async (req, res) => {
    const user = await User.findById(req.params.id);

    if (user) {
        user.balance = req.body.balance !== undefined ? Number(req.body.balance) : user.balance;
        user.isAdmin = req.body.isAdmin !== undefined ? Boolean(req.body.isAdmin) : user.isAdmin;

        const updatedUser = await user.save();
        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            isAdmin: updatedUser.isAdmin,
            balance: updatedUser.balance,
        });
    } else {
        res.status(404).json({ message: 'User not found' });
    }
};

// @desc    Delete user and block IP
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
    const user = await User.findById(req.params.id);

    if (user) {
        const { blockIp } = req.query;
        if (blockIp === 'true' && user.lastIp && !isPrivateIp(user.lastIp)) {
            const adminIp = getClientIp(req);
            if (user.lastIp !== adminIp) {
                const alreadyBlocked = await BlockedIP.findOne({ ip: user.lastIp });
                if (!alreadyBlocked) {
                    await BlockedIP.create({ ip: user.lastIp, reason: `Blocked when deleting user ${user.email}` });
                }
            } else {
                console.log(`[WARNING] Admin attempted to block their own IP (${adminIp}). Skipped IP blocking.`);
            }
        }
        await User.findByIdAndDelete(req.params.id);
        res.json({ message: 'User removed' });
    } else {
        res.status(404).json({ message: 'User not found' });
    }
};

// @desc    Get all blocked IPs (Admin)
// @route   GET /api/users/blocked-ips
const getBlockedIps = async (req, res) => {
    const ips = await BlockedIP.find({}).sort({ createdAt: -1 });
    res.json(ips);
};

// @desc    Unblock an IP (Admin)
// @route   DELETE /api/users/blocked-ips/:id
const unblockIp = async (req, res) => {
    const blocked = await BlockedIP.findById(req.params.id);
    if (!blocked) {
        return res.status(404).json({ message: 'Blocked IP record not found' });
    }
    await blocked.deleteOne();
    res.json({ message: 'IP unblocked' });
};

module.exports = {
    authUser,
    registerUser,
    forgotPassword,
    resetPassword,
    changePassword,
    getUserProfile,
    getUsers,
    updateUser,
    deleteUser,
    getBlockedIps,
    unblockIp
};
