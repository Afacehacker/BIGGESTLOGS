const socketIO = require('socket.io');

const defaultAllowedOrigins = [
    'https://thebiggestlogs.com.ng',
    'https://www.thebiggestlogs.com.ng',
    'http://thebiggestlogs.com.ng',
    'http://www.thebiggestlogs.com.ng',
    'https://biggestlogs.vercel.app',
    'https://biggestlogs-one.vercel.app',
    'https://biggestlogg.com.ng',
    'https://www.biggestlogg.com.ng',
    'http://biggestlogg.com.ng',
    'http://www.biggestlogg.com.ng',
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:3000'
];

const isOriginAllowed = (origin, customAllowed = defaultAllowedOrigins) => {
    if (!origin) return true;
    const cleanOrigin = origin.replace(/\/+$/, '');
    if (customAllowed.includes(cleanOrigin)) return true;
    if (/^https:\/\/.*\.vercel\.app$/.test(cleanOrigin)) return true;
    if (/^https?:\/\/(.*\.)?thebiggestlogs\.com\.ng$/.test(cleanOrigin)) return true;
    if (/^https?:\/\/(.*\.)?biggestlogg\.com\.ng$/.test(cleanOrigin)) return true;
    return false;
};

const initSocket = (server, customOrigins) => {
    const allowed = Array.isArray(customOrigins) ? customOrigins : defaultAllowedOrigins;
    const io = socketIO(server, {
        cors: {
            origin: (origin, callback) => {
                if (isOriginAllowed(origin, allowed)) {
                    callback(null, true);
                } else {
                    callback(null, false);
                }
            },
            methods: ['GET', 'POST'],
            credentials: true
        }
    });

    let users = [];

    const addUser = (userId, socketId, isAdmin) => {
        !users.some((user) => user.userId === userId) &&
            users.push({ userId, socketId, isAdmin });
    };

    const removeUser = (socketId) => {
        users = users.filter((user) => user.socketId !== socketId);
    };

    const getUser = (userId) => {
        return users.find((user) => user.userId === userId);
    };

    io.on('connection', (socket) => {
        // When connected
        socket.on('addUser', ({ userId, isAdmin }) => {
            addUser(userId, socket.id, isAdmin);
            io.emit('getUsers', users);
        });

        // Send and receive message
        socket.on('sendMessage', ({ senderId, receiverId, message, image, isAdmin }) => {
            const user = getUser(receiverId);
            
            // If receiver is admin and sender is user
            if (!isAdmin) {
                // Broadcast to all connected admins
                const admins = users.filter(u => u.isAdmin);
                admins.forEach(admin => {
                    io.to(admin.socketId).emit('getMessage', {
                        senderId,
                        message,
                        image,
                        createdAt: new Date()
                    });
                });
            } else {
                // Admin sending to specific user
                if (user) {
                    io.to(user.socketId).emit('getMessage', {
                        senderId,
                        message,
                        image,
                        createdAt: new Date()
                    });
                }
            }
        });

        // Typing indicator
        socket.on('typing', ({ senderId, receiverId, isTyping, isAdmin }) => {
            if (!isAdmin) {
                const admins = users.filter(u => u.isAdmin);
                admins.forEach(admin => {
                    io.to(admin.socketId).emit('getTyping', { senderId, isTyping });
                });
            } else {
                const user = getUser(receiverId);
                if (user) {
                    io.to(user.socketId).emit('getTyping', { senderId, isTyping });
                }
            }
        });

        // When disconnect
        socket.on('disconnect', () => {
            removeUser(socket.id);
            io.emit('getUsers', users);
        });
    });

    return io;
};

module.exports = initSocket;
