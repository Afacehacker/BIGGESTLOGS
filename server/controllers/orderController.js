const crypto = require('crypto');
const Order = require('../models/Order');
const Account = require('../models/Account');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const sendAdminNotification = require('../utils/sendEmail');

const addOrderItems = async (req, res) => {
    const { accountId } = req.body;
    const quantity = Math.max(1, parseInt(req.body.quantity, 10) || 1);

    if (!accountId) {
        return res.status(400).json({ message: 'Account ID is required' });
    }

    const account = await Account.findById(accountId);
    if (!account || account.stock < quantity) {
        return res.status(400).json({ message: 'Insufficient stock available or account not found' });
    }

    const totalPrice = Number(account.price) * quantity;

    // 1. Atomically reserve stock
    const reservedAccount = await Account.findOneAndUpdate(
        { _id: accountId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true }
    );
    if (!reservedAccount) {
        return res.status(400).json({ message: 'Insufficient stock available for this quantity' });
    }

    // 2. Atomically deduct user balance
    const updatedUser = await User.findOneAndUpdate(
        { _id: req.user._id, balance: { $gte: totalPrice } },
        { $inc: { balance: -totalPrice } },
        { new: true }
    );
    if (!updatedUser) {
        // Roll back stock reservation if balance check failed
        await Account.findByIdAndUpdate(accountId, { $inc: { stock: quantity } });
        return res.status(400).json({ message: 'Insufficient balance to purchase this listing. Please fund your wallet.' });
    }

    // 3. Pop unique credentials from pool if available, else fall back to shared credentials
    const poppedCredentials = [];
    for (let i = 0; i < quantity; i++) {
        const prev = await Account.findOneAndUpdate(
            { _id: accountId, 'credentialsPool.0': { $exists: true } },
            { $pop: { credentialsPool: -1 } },
            { new: false }
        );
        if (prev && Array.isArray(prev.credentialsPool) && prev.credentialsPool.length > 0) {
            poppedCredentials.push(prev.credentialsPool[0]);
        } else {
            break;
        }
    }

    const deliveredCredentials = poppedCredentials.length > 0
        ? poppedCredentials.join('\n')
        : account.credentials;

    const orderId = 'LOG-' + crypto.randomBytes(5).toString('hex').toUpperCase();

    const order = new Order({
        user: req.user._id,
        account: accountId,
        orderId,
        quantity,
        totalPrice,
        deliveredCredentials,
        paymentMethod: 'wallet',
        status: 'completed',
        deliveredAt: Date.now()
    });
    const createdOrder = await order.save();

    await Transaction.create({
        user: req.user._id,
        amount: totalPrice,
        type: 'purchase',
        status: 'completed',
        description: quantity > 1 ? `Purchased ${quantity}x ${account.title}` : `Purchased ${account.title}`
    });

    sendAdminNotification(
        `New Order Placed: ${account.title}`,
        `Hello Admin,\n\nA new order has just been placed!\n\nUser: ${updatedUser.name} (${updatedUser.email})\nItem: ${account.title}\nQuantity: ${quantity}\nTotal Price: ₦${totalPrice}\nOrder ID: ${createdOrder.orderId}\nLog in to the admin panel for details.`
    );

    res.status(201).json(createdOrder);
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
const getOrderById = async (req, res) => {
    const order = await Order.findById(req.params.id).populate('user', 'name email').populate('account');

    if (order) {
        if (order.user._id.toString() !== req.user._id.toString() && !req.user.isAdmin) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        const obj = order.toObject();
        if (!req.user.isAdmin) {
            obj.deliveredCredentials = order.status === 'completed'
                ? (order.deliveredCredentials || order.account?.credentials || '')
                : undefined;
            if (obj.account) {
                delete obj.account.credentials;
                delete obj.account.credentialsPool;
            }
        }
        res.json(obj);
    } else {
        res.status(404).json({ message: 'Order not found' });
    }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
const getMyOrders = async (req, res) => {
    const orders = await Order.find({ user: req.user._id })
        .populate('account', 'title platform type price image credentials')
        .sort({ createdAt: -1 });

    const sanitized = orders.map((order) => {
        const obj = order.toObject();
        if (order.status === 'completed') {
            obj.deliveredCredentials = order.deliveredCredentials || order.account?.credentials || '';
        } else {
            delete obj.deliveredCredentials;
        }
        if (obj.account) {
            delete obj.account.credentials;
        }
        return obj;
    });

    res.json(sanitized);
};

// @desc    Request 24-hour replacement warranty
// @route   POST /api/orders/:id/warranty
const requestWarranty = async (req, res) => {
    const { note } = req.body;
    const order = await Order.findById(req.params.id).populate('account', 'title');

    if (!order) {
        return res.status(404).json({ message: 'Order not found' });
    }
    if (order.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to claim warranty on this order' });
    }
    if (order.status !== 'completed') {
        return res.status(400).json({ message: 'Warranty is only available for completed orders' });
    }
    if (order.warrantyStatus && order.warrantyStatus !== 'none') {
        return res.status(400).json({ message: `Warranty already ${order.warrantyStatus}` });
    }
    if (!note || !String(note).trim()) {
        return res.status(400).json({ message: 'Please describe the login issue' });
    }

    const deliveredTime = new Date(order.deliveredAt || order.createdAt).getTime();
    const hoursElapsed = (Date.now() - deliveredTime) / (1000 * 60 * 60);
    if (hoursElapsed > 24) {
        return res.status(400).json({ message: 'The 24-hour replacement warranty window for this order has expired. Please contact support.' });
    }

    order.warrantyStatus = 'requested';
    order.warrantyNote = String(note).trim();
    order.warrantyRequestedAt = new Date();
    await order.save();

    sendAdminNotification(
        `Warranty Claim: ${order.orderId}`,
        `Hello Admin,\n\nUser ${req.user.name} (${req.user.email}) requested a 24-hour replacement warranty.\n\nOrder ID: ${order.orderId}\nItem: ${order.account?.title || 'Unknown'}\nIssue: ${order.warrantyNote}\n\nPlease review in the Admin Orders tab.`
    );

    res.json(order);
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders
const getOrders = async (req, res) => {
    const orders = await Order.find({})
        .populate('user', 'id name email')
        .populate('account', 'title platform price')
        .sort({ createdAt: -1 })
        .lean();
    res.json(orders);
};

// @desc    Update order status or warranty (Admin)
// @route   PUT /api/orders/:id/status
const updateOrderStatus = async (req, res) => {
    const order = await Order.findById(req.params.id);

    if (!order) {
        return res.status(404).json({ message: 'Order not found' });
    }

    const previousStatus = order.status;
    if (req.body.status) {
        order.status = req.body.status;
    }

    if (order.status === 'completed' && previousStatus !== 'completed') {
        order.deliveredAt = Date.now();
        const qty = order.quantity || 1;
        await Account.findOneAndUpdate(
            { _id: order.account, stock: { $gte: qty } },
            { $inc: { stock: -qty } }
        );
    }

    if (req.body.deliveredCredentials !== undefined) {
        order.deliveredCredentials = String(req.body.deliveredCredentials).trim();
    }
    if (req.body.warrantyStatus) {
        order.warrantyStatus = req.body.warrantyStatus;
    }
    if (req.body.warrantyResponse !== undefined) {
        order.warrantyResponse = String(req.body.warrantyResponse).trim();
    }

    const updatedOrder = await order.save();
    res.json(updatedOrder);
};

module.exports = { addOrderItems, getOrderById, getMyOrders, requestWarranty, getOrders, updateOrderStatus };
