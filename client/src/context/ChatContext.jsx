import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { AuthContext } from './AuthContext';
import API from '../services/api';

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
    const { user } = useContext(AuthContext);
    const [messages, setMessages] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isTyping, setIsTyping] = useState(false);
    const [socketInstance, setSocketInstance] = useState(null);
    const socket = useRef(null);
    const activeChatRef = useRef(null);
    const isLocalHost =
        typeof window !== 'undefined' &&
        (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    const endpoint = isLocalHost
        ? undefined
        : (import.meta.env.VITE_SOCKET_URL || window.location.origin);

    useEffect(() => {
        activeChatRef.current = activeChat;
    }, [activeChat]);

    useEffect(() => {
        if (!user?._id) return;

        let cancelled = false;

        // Dynamically load socket.io-client only for signed-in users to save data for guests
        import('socket.io-client').then(({ io }) => {
            if (cancelled) return;
            const s = io(endpoint, {
                path: '/socket.io',
                transports: isLocalHost ? ['websocket', 'polling'] : ['polling'],
                reconnectionAttempts: 3,
                reconnectionDelay: 4000,
                reconnectionDelayMax: 15000,
                timeout: 20000,
                forceNew: true,
            });
            socket.current = s;
            setSocketInstance(s);
            s.emit('addUser', { userId: user._id, isAdmin: user.isAdmin });

            s.on('getMessage', (data) => {
                const currentActiveChat = activeChatRef.current;

                const shouldAppend = !user.isAdmin || (user.isAdmin && (data.senderId == currentActiveChat?.user?._id || data.isAdmin));

                if (shouldAppend) {
                    setMessages((prev) => [...prev, {
                        sender: data.senderType || (data.isAdmin ? 'admin' : 'user'),
                        message: data.message,
                        image: data.image,
                        createdAt: data.createdAt || new Date()
                    }]);
                }

                if (!user.isAdmin) {
                    setUnreadCount(prev => prev + 1);
                }
            });

            s.on('getTyping', (data) => {
                setIsTyping(data.isTyping);
            });
        }).catch(() => {});

        return () => {
            cancelled = true;
            if (socket.current) {
                socket.current.disconnect();
                socket.current = null;
                setSocketInstance(null);
            }
        };
    }, [user?._id, user?.isAdmin, endpoint]);

    const fetchMyChat = useCallback(async () => {
        try {
            const { data } = await API.get('/chats/me');
            setMessages(data.messages);
            setActiveChat(data);
            setUnreadCount(data.unreadCountUser);
        } catch (error) {
            console.error('Error fetching chat:', error);
        }
    }, []);

    const sendMessage = useCallback(async (message, image, receiverId, senderType) => {
        try {
            const currentUserId = user?._id;
            const effectiveSender = senderType || (user?.isAdmin ? 'admin' : 'user');
            const msgData = {
                message,
                image,
                userId: receiverId,
                senderType: effectiveSender
            };

            await API.post('/chats/message', msgData);

            if (socket.current && effectiveSender !== 'bot') {
                socket.current.emit('sendMessage', {
                    senderId: currentUserId,
                    receiverId: receiverId || 'admin',
                    message,
                    image,
                    isAdmin: user?.isAdmin,
                    senderType: effectiveSender
                });
            }

            if (!user?.isAdmin || (user?.isAdmin && receiverId == activeChat?.user?._id)) {
                setMessages(prev => [...prev, {
                    sender: effectiveSender,
                    message,
                    image,
                    createdAt: new Date()
                }]);
            }
        } catch (error) {
            console.error('Error sending message:', error);
        }
    }, [user?._id, user?.isAdmin, activeChat?.user?._id]);

    const markSeen = useCallback(async (userId) => {
        try {
            await API.put('/chats/seen', { userId });
            setUnreadCount(0);
        } catch (error) {
            console.error('Error marking as seen:', error);
        }
    }, []);

    return (
        <ChatContext.Provider value={{
            messages,
            setMessages,
            activeChat,
            setActiveChat,
            sendMessage,
            fetchMyChat,
            unreadCount,
            setUnreadCount,
            isTyping,
            socket: socketInstance,
            markSeen
        }}>
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = () => useContext(ChatContext);
