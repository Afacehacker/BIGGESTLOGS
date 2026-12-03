const BlockedIP = require('../models/BlockedIP');
const { getClientIp, isPrivateIp } = require('../utils/ipHelper');

const checkBlockedIp = async (req, res, next) => {
    const ip = getClientIp(req);

    if (ip && !isPrivateIp(ip)) {
        try {
            const blocked = await BlockedIP.findOne({ ip });
            if (blocked) {
                console.log(`[BLOCKED] Request from blocked IP attempted: ${ip}`);
                return res.status(403).json({ message: 'Your IP address has been blocked from accessing this site.' });
            }
        } catch (error) {
            console.error('Error checking blocked IP:', error);
        }
    }
    
    next();
};

module.exports = { checkBlockedIp };
