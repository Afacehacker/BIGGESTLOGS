const Transaction = require('../models/Transaction');
const User = require('../models/User');
const sendAdminNotification = require('../utils/sendEmail');

// @desc    Create a deposit request
// @route   POST /api/transactions/deposit
// @access  Private
const createDeposit = async (req, res) => {
    const parsedAmount = Number(req.body.amount);
    const { paymentProof } = req.body;

    if (!Number.isFinite(parsedAmount) || parsedAmount < 500) {
        return res.status(400).json({ message: 'Minimum valid deposit amount is ₦500' });
    }
    if (!paymentProof || typeof paymentProof !== 'string' || !paymentProof.trim()) {
        return res.status(400).json({ message: 'Payment receipt screenshot is required' });
    }

    const transaction = new Transaction({
        user: req.user._id,
        amount: parsedAmount,
        type: 'deposit',
        paymentProof: paymentProof.trim(),
        description: `Deposit request of ₦${parsedAmount}`
    });

    const createdTransaction = await transaction.save();
    const user = await User.findById(req.user._id);

    if (user) {
        sendAdminNotification(
            'New Deposit Request: ₦' + parsedAmount,
            `Hello Admin,\n\nA new wallet funding/deposit request has been submitted.\n\nUser: ${user.name} (${user.email})\nAmount: ₦${parsedAmount}\n\nPlease check the admin panel to view the proof of payment and approve or reject it.`
        );
    }

    res.status(201).json(createdTransaction);
};

// @desc    Get current user's transactions
// @route   GET /api/transactions/my
// @access  Private
const getMyTransactions = async (req, res) => {
    const transactions = await Transaction.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(transactions);
};

// --- ADMIN ONLY ---

// @desc    Get all transactions (deposits)
// @route   GET /api/transactions
// @access  Private/Admin
const getAllTransactions = async (req, res) => {
    const transactions = await Transaction.find({ type: 'deposit' })
        .populate('user', 'name email balance')
        .sort({ createdAt: -1 })
        .lean();
    res.json(transactions);
};

// @desc    Update deposit status (Approve/Reject) atomically
// @route   PUT /api/transactions/:id/status
// @access  Private/Admin
const updateDepositStatus = async (req, res) => {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
        return res.status(400).json({ message: 'Invalid deposit status. Must be approved or rejected.' });
    }

    // Atomically transition from pending so double-clicks cannot credit twice
    const updatedTransaction = await Transaction.findOneAndUpdate(
        { _id: req.params.id, status: 'pending', type: 'deposit' },
        { status },
        { new: true }
    );

    if (!updatedTransaction) {
        const existing = await Transaction.findById(req.params.id);
        if (!existing) {
            return res.status(404).json({ message: 'Transaction not found' });
        }
        return res.status(400).json({ message: 'Transaction already processed' });
    }

    if (status === 'approved') {
        await User.findByIdAndUpdate(updatedTransaction.user, {
            $inc: { balance: updatedTransaction.amount }
        });
    }

    res.json(updatedTransaction);
};

module.exports = { createDeposit, getMyTransactions, getAllTransactions, updateDepositStatus };
