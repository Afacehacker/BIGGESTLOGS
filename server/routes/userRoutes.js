const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').post(registerUser).get(protect, admin, getUsers);
router.post('/login', authUser);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.put('/change-password', protect, changePassword);
router.route('/profile').get(protect, getUserProfile);
router.get('/blocked-ips', protect, admin, getBlockedIps);
router.delete('/blocked-ips/:id', protect, admin, unblockIp);
router.route('/:id').put(protect, admin, updateUser).delete(protect, admin, deleteUser);

module.exports = router;
