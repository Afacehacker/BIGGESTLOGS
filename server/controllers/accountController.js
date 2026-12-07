const Account = require('../models/Account');

// @desc    Fetch all accounts with filtering (public, excludes credentials)
// @route   GET /api/accounts
const getAccounts = async (req, res) => {
    const { platform, type, minPrice, maxPrice, search, inStock, sort } = req.query;
    let query = {};

    if (platform && platform !== 'all') {
        query.platform = { $regex: `^${platform.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' };
    }
    if (type && type !== 'all') {
        query.type = { $regex: `^${type.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' };
    }
    if (minPrice || maxPrice) {
        query.price = {};
        if (minPrice) query.price.$gte = Number(minPrice);
        if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (inStock === 'true') {
        query.stock = { $gt: 0 };
    }
    if (search) {
        query.$or = [
            { title: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
            { platform: { $regex: search, $options: 'i' } }
        ];
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { price: 1 };
    else if (sort === 'price_desc') sortObj = { price: -1 };

    const accounts = await Account.find(query)
        .select('-credentials -credentialsPool -__v -updatedAt')
        .sort(sortObj)
        .lean();

    const trimmedAccounts = accounts.map((acc) => ({
        ...acc,
        media: Array.isArray(acc.media) && acc.media.length > 0 ? [acc.media[0]] : [],
    }));

    res.set('Cache-Control', 'no-cache');
    res.json(trimmedAccounts);
};

// @desc    Fetch all accounts for admin (includes credentials & pool)
// @route   GET /api/accounts/admin/all
const getAdminAccounts = async (req, res) => {
    const accounts = await Account.find({}).sort({ createdAt: -1 }).lean();
    res.json(accounts);
};

// @desc    Fetch single account (public, excludes credentials)
// @route   GET /api/accounts/:id
const getAccountById = async (req, res) => {
    const account = await Account.findById(req.params.id).select('-credentials -credentialsPool');
    if (account) {
        res.json(account);
    } else {
        res.status(404).json({ message: 'Account not found' });
    }
};

// @desc    Create an account listing (Admin)
// @route   POST /api/accounts
const createAccount = async (req, res) => {
    const { platform, type, title, description, price, stock, image, media, credentials, credentialsPool, badges } = req.body;

    const cleanPool = Array.isArray(credentialsPool)
        ? credentialsPool.map(c => String(c).trim()).filter(Boolean)
        : [];

    const finalStock = cleanPool.length > 0 ? cleanPool.length : Number(stock ?? 1);
    const finalCredentials = (credentials && String(credentials).trim())
        ? String(credentials).trim()
        : (cleanPool.length > 0 ? cleanPool[0] : '');

    if (!finalCredentials) {
        return res.status(400).json({ message: 'Credentials or credentials pool is required' });
    }

    const finalImage = image || (media && media.length > 0 ? media[0] : '');

    const account = new Account({
        platform,
        type,
        title,
        description,
        price: Number(price),
        stock: finalStock,
        image: finalImage,
        media: media || [],
        credentials: finalCredentials,
        credentialsPool: cleanPool,
        badges,
    });

    const createdAccount = await account.save();
    res.status(201).json(createdAccount);
};

// @desc    Update an account (Admin)
// @route   PUT /api/accounts/:id
const updateAccount = async (req, res) => {
    const account = await Account.findById(req.params.id);

    if (account) {
        account.platform = req.body.platform || account.platform;
        account.type = req.body.type || account.type;
        account.title = req.body.title || account.title;
        account.description = req.body.description || account.description;
        account.price = req.body.price !== undefined ? Number(req.body.price) : account.price;

        if (Array.isArray(req.body.credentialsPool)) {
            const cleanPool = req.body.credentialsPool.map(c => String(c).trim()).filter(Boolean);
            account.credentialsPool = cleanPool;
            if (cleanPool.length > 0) {
                account.stock = cleanPool.length;
                if (!req.body.credentials) {
                    account.credentials = cleanPool[0];
                }
            } else if (req.body.stock !== undefined) {
                account.stock = Number(req.body.stock);
            }
        } else if (req.body.stock !== undefined) {
            account.stock = Number(req.body.stock);
        }

        if (req.body.media !== undefined) {
            account.media = req.body.media;
        }
        account.image = req.body.image !== undefined
            ? req.body.image
            : (account.media && account.media.length > 0 ? account.media[0] : account.image);

        if (req.body.credentials !== undefined && String(req.body.credentials).trim()) {
            account.credentials = String(req.body.credentials).trim();
        }
        account.badges = req.body.badges || account.badges;

        const updatedAccount = await account.save();
        res.json(updatedAccount);
    } else {
        res.status(404).json({ message: 'Account not found' });
    }
};

// @desc    Delete an account (Admin)
// @route   DELETE /api/accounts/:id
const deleteAccount = async (req, res) => {
    const account = await Account.findById(req.params.id);
    if (account) {
        await account.deleteOne();
        res.json({ message: 'Account removed' });
    } else {
        res.status(404).json({ message: 'Account not found' });
    }
};

module.exports = { getAccounts, getAdminAccounts, getAccountById, createAccount, updateAccount, deleteAccount };
