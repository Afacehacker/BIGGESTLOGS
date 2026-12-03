import React, { useState, useEffect, useRef } from 'react';
import API from '../services/api';
import { useChat } from '../context/ChatContext';
import { Send, Search, CheckCircle, Image as ImageIcon, X, Download, Loader2, MessageCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

const SupportTab = () => {
    const [conversations, setConversations] = useState([]);
    const { messages, setMessages, activeChat, setActiveChat, sendMessage, socket, markSeen, isTyping } = useChat();
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [adminInput, setAdminInput] = useState('');
    const [uploading, setUploading] = useState(false);
    const [depositModal, setDepositModal] = useState(null); // { mode: 'approve'|'reject', msg }
    const [depositInput, setDepositInput] = useState('');
    const messagesEndRef = useRef(null);

    useEffect(() => {
        fetchConversations();
    }, []);

    useEffect(() => {
        if (activeChat?.user?._id && activeChat.unreadCountAdmin > 0) {
            markSeen(activeChat.user._id);
            setConversations(prev => prev.map(c => c._id === activeChat._id ? { ...c, unreadCountAdmin: 0 } : c));
        }
    }, [activeChat?._id, activeChat?.unreadCountAdmin, markSeen]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const fetchConversations = async () => {
        setLoading(true);
        try {
            const { data } = await API.get('/chats');
            setConversations(data);
        } catch (error) {
            toast.error('Failed to load conversations');
        }
        setLoading(false);
    };

    const handleSelectChat = (chat) => {
        setActiveChat(chat);
        setMessages(chat.messages);
    };

    const handleSend = async (e) => {
        if (e) e.preventDefault();
        if ((!adminInput.trim() && !uploading) || !activeChat) return;

        const text = adminInput.trim();
        setAdminInput('');

        await sendMessage(text, null, activeChat.user._id, 'admin');

        if (socket) {
            socket.emit('typing', { senderId: 'admin', receiverId: activeChat.user._id, isTyping: false, isAdmin: true });
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file || !activeChat) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('image', file);

        try {
            const { data: imageUrl } = await API.post('/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            await sendMessage("", imageUrl, activeChat.user._id, 'admin');
            toast.success('Photo sent');
        } catch (error) {
            console.error('Upload failed', error);
            toast.error('Failed to send photo');
        } finally {
            setUploading(false);
        }
    };

    const handleTyping = (e) => {
        setAdminInput(e.target.value);
        if (socket && activeChat) {
            socket.emit('typing', { senderId: 'admin', receiverId: activeChat.user._id, isTyping: e.target.value.length > 0, isAdmin: true });
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const updateStatus = async (status) => {
        if (!activeChat) return;
        try {
            await API.put(`/chats/${activeChat._id}/status`, { status });
            setActiveChat({ ...activeChat, status });
            toast.success(`Marked as ${status}`);
            fetchConversations();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const submitDepositAction = async (e) => {
        e.preventDefault();
        if (!activeChat || !depositModal) return;

        if (depositModal.mode === 'approve') {
            const amount = Number(depositInput);
            if (!Number.isFinite(amount) || amount <= 0) {
                return toast.error('Enter a valid amount');
            }
            try {
                await API.post('/chats/deposit/approve', {
                    userId: activeChat.user._id,
                    amount,
                    imageUrl: depositModal.msg.image
                });
                toast.success('Deposit approved and credited!');
                setDepositModal(null);
                setDepositInput('');
                fetchConversations();
            } catch (error) {
                toast.error(error.response?.data?.message || 'Failed to approve deposit');
            }
        } else {
            const reason = depositInput.trim() || "Invalid receipt or payment not found.";
            try {
                await sendMessage(`❌ Your deposit request was rejected. Reason: ${reason}`, null, activeChat.user._id, 'admin');
                toast.success('Rejection message sent');
                setDepositModal(null);
                setDepositInput('');
            } catch (error) {
                toast.error('Failed to send rejection');
            }
        }
    };

    const filteredConversations = (Array.isArray(conversations) ? conversations : []).filter(c =>
        c.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.user?.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex flex-col md:flex-row h-[720px] bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-gray-100 dark:border-slate-800 shadow-sm relative">
            {/* Sidebar: Conv List */}
            <div className="w-full md:w-1/3 h-64 md:h-auto border-b md:border-b-0 md:border-r border-gray-100 dark:border-slate-800 flex flex-col bg-gray-50/40 dark:bg-slate-900/50">
                <div className="p-4 border-b border-gray-100 dark:border-slate-800">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                            type="text"
                            placeholder="Search users..."
                            className="w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500/20 outline-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {loading ? (
                        <div className="p-8 text-center text-gray-400">Loading...</div>
                    ) : (
                        filteredConversations.map(chat => (
                            <div
                                key={chat._id}
                                onClick={() => handleSelectChat(chat)}
                                className={`p-4 cursor-pointer hover:bg-white dark:hover:bg-slate-800 transition-colors border-b border-gray-100 dark:border-slate-800 flex items-center gap-3 ${activeChat?._id === chat._id ? 'bg-white dark:bg-slate-800 border-l-4 border-emerald-600' : ''}`}
                            >
                                <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-950/60 rounded-full flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-bold text-base shrink-0">
                                    {chat.user?.name?.[0] || '?'}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start">
                                        <h4 className="font-bold text-sm text-gray-900 dark:text-white truncate">{chat.user?.name || 'Deleted User'}</h4>
                                        <span className="text-[10px] text-gray-400">{new Date(chat.lastMessage).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                    <p className="text-xs text-gray-500 dark:text-slate-400 truncate mt-1">
                                        {(Array.isArray(chat?.messages) && chat.messages.length > 0) ? chat.messages[chat.messages.length - 1]?.message : 'No messages'}
                                    </p>
                                </div>
                                {chat.unreadCountAdmin > 0 && (
                                    <span className="bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                                        {chat.unreadCountAdmin}
                                    </span>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Main Chat Area */}
            {activeChat ? (
                <div className="flex-1 flex flex-col min-h-0">
                    {/* Chat Header */}
                    <div className="p-4 md:p-6 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center font-bold">
                                {activeChat.user?.name?.[0] || '?'}
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900 dark:text-white">{activeChat.user?.name}</h3>
                                <p className="text-[10px] text-gray-500 dark:text-slate-400 font-medium uppercase tracking-widest">{activeChat.user?.email}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <select
                                value={activeChat.status}
                                onChange={(e) => updateStatus(e.target.value)}
                                className="text-xs font-bold border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-lg px-2 py-1 outline-none"
                            >
                                <option value="open">Open</option>
                                <option value="pending">Pending</option>
                                <option value="resolved">Resolved</option>
                            </select>
                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                activeChat.status === 'resolved' ? 'bg-green-100 dark:bg-emerald-950/60 text-green-700 dark:text-emerald-300' : 'bg-yellow-100 dark:bg-amber-950/60 text-yellow-700 dark:text-amber-300'
                            }`}>
                                {activeChat.status}
                            </span>
                        </div>
                    </div>

                    {/* Chat Messages */}
                    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-gray-50/40 dark:bg-slate-950/50">
                        {Array.isArray(messages) && messages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] md:max-w-[70%] ${msg.sender === 'admin' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                                    <div className={`p-3.5 rounded-2xl shadow-sm ${
                                        msg.sender === 'admin'
                                            ? 'bg-emerald-600 text-white rounded-tr-none'
                                            : msg.sender === 'bot'
                                                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 rounded-tl-none border border-emerald-200 dark:border-emerald-800'
                                                : 'bg-white dark:bg-slate-800 text-gray-800 dark:text-white rounded-tl-none border border-gray-100 dark:border-slate-700'
                                    }`}>
                                        {msg.message && <p className="text-sm leading-relaxed whitespace-pre-line">{msg.message}</p>}
                                        {msg.image && (
                                            <div className="relative mt-2">
                                                <img src={msg.image} alt="Upload" className="rounded-xl border border-gray-200 dark:border-slate-700 max-h-60 object-contain cursor-pointer" onClick={() => window.open(msg.image)} />
                                                <div className="mt-2 flex flex-wrap gap-2">
                                                    <a href={msg.image} download className="p-1.5 bg-black/60 text-white rounded-lg hover:bg-black transition-colors text-xs flex items-center gap-1"><Download size={13} /> Save</a>
                                                    {msg.sender === 'user' && (
                                                        <>
                                                            <button onClick={() => { setDepositModal({ mode: 'approve', msg }); setDepositInput(''); }} className="bg-emerald-500 text-white px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 hover:bg-emerald-600">
                                                                <CheckCircle size={13} /> APPROVE
                                                            </button>
                                                            <button onClick={() => { setDepositModal({ mode: 'reject', msg }); setDepositInput(''); }} className="bg-red-500 text-white px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 hover:bg-red-600">
                                                                <X size={13} /> REJECT
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                        <p className={`text-[10px] mt-1.5 opacity-60 font-medium ${msg.sender === 'admin' ? 'text-right' : 'text-left'}`}>
                                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {isTyping && (
                            <div className="flex justify-start">
                                <span className="text-[10px] text-gray-400 font-bold animate-pulse uppercase tracking-wider">User is typing...</span>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Chat Input */}
                    <form onSubmit={handleSend} className="p-4 bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 flex items-center gap-3">
                        <label className="cursor-pointer text-gray-400 hover:text-emerald-600 transition-colors p-2">
                            <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading || !activeChat} />
                            {uploading ? <Loader2 size={22} className="animate-spin text-emerald-600" /> : <ImageIcon size={22} />}
                        </label>
                        <textarea
                            rows="1"
                            value={adminInput}
                            onChange={handleTyping}
                            onKeyDown={handleKeyDown}
                            placeholder="Type a reply..."
                            className="flex-1 bg-gray-50 dark:bg-slate-800 text-slate-900 dark:text-white border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none resize-none transition-all"
                        />
                        <button type="submit" disabled={!adminInput.trim() && !uploading} className="bg-emerald-600 text-white p-3.5 rounded-2xl shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
                            <Send size={20} />
                        </button>
                    </form>
                </div>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8">
                    <MessageCircle size={56} className="mb-4 opacity-20" />
                    <p className="font-bold">Select a conversation to start chatting</p>
                </div>
            )}

            {depositModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <form onSubmit={submitDepositAction} className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
                        <div className="flex justify-between items-center">
                            <h4 className="font-bold text-base text-slate-900 dark:text-white">
                                {depositModal.mode === 'approve' ? 'Approve Chat Deposit' : 'Reject Chat Deposit'}
                            </h4>
                            <button type="button" onClick={() => setDepositModal(null)} className="text-slate-400"><X size={18} /></button>
                        </div>
                        <input
                            type={depositModal.mode === 'approve' ? 'number' : 'text'}
                            required={depositModal.mode === 'approve'}
                            min={depositModal.mode === 'approve' ? '1' : undefined}
                            value={depositInput}
                            onChange={(e) => setDepositInput(e.target.value)}
                            placeholder={depositModal.mode === 'approve' ? 'Amount to credit (₦)' : 'Rejection reason (optional)'}
                            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white outline-none"
                        />
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setDepositModal(null)} className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500">Cancel</button>
                            <button type="submit" className={`px-4 py-2 rounded-xl text-xs font-bold text-white ${depositModal.mode === 'approve' ? 'bg-emerald-600' : 'bg-rose-600'}`}>
                                {depositModal.mode === 'approve' ? 'Credit Wallet' : 'Send Rejection'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default SupportTab;
