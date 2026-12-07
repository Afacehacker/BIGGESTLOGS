import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';
import { Package, ShieldCheck, Clock, Copy, Check, AlertTriangle, Lock, X } from 'lucide-react';
import { toast } from 'react-hot-toast';

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [copiedId, setCopiedId] = useState(null);

    // Warranty modal state
    const [warrantyOrder, setWarrantyOrder] = useState(null);
    const [warrantyNote, setWarrantyNote] = useState('');
    const [submittingWarranty, setSubmittingWarranty] = useState(false);

    // Change password state
    const [showPasswordBox, setShowPasswordBox] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [savingPassword, setSavingPassword] = useState(false);

    const fetchOrders = async () => {
        try {
            const { data } = await API.get('/orders/myorders');
            setOrders(data);
        } catch (error) {
            console.error("Failed to load orders:", error);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const copyToClipboard = (text, id) => {
        navigator.clipboard.writeText(text);
        setCopiedId(id);
        toast.success('Credentials copied to clipboard!');
        setTimeout(() => setCopiedId(null), 2000);
    };

    const isWithin24Hours = (order) => {
        const deliveredTime = new Date(order.deliveredAt || order.createdAt).getTime();
        return (Date.now() - deliveredTime) <= 24 * 60 * 60 * 1000;
    };

    const handleWarrantySubmit = async (e) => {
        e.preventDefault();
        if (!warrantyOrder || !warrantyNote.trim()) return;
        setSubmittingWarranty(true);
        try {
            await API.post(`/orders/${warrantyOrder._id}/warranty`, { note: warrantyNote });
            toast.success('Warranty replacement request submitted!');
            setWarrantyOrder(null);
            setWarrantyNote('');
            fetchOrders();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit warranty claim');
        } finally {
            setSubmittingWarranty(false);
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setSavingPassword(true);
        try {
            const { data } = await API.put('/users/change-password', { currentPassword, newPassword });
            toast.success(data.message || 'Password updated');
            setCurrentPassword('');
            setNewPassword('');
            setShowPasswordBox(false);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update password');
        } finally {
            setSavingPassword(false);
        }
    };

    if (!user) return <div className="pt-32 text-center text-slate-500 dark:text-slate-400 font-bold">Please log in to view your order dashboard.</div>;

    return (
        <div className="bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-900 dark:text-slate-100 transition-colors duration-300 pb-32">
            <div className="px-3 sm:px-4 pt-5 sm:pt-8 max-w-3xl mx-auto">
                <div className="flex flex-wrap justify-between items-start sm:items-center gap-3 mb-6">
                    <div className="min-w-0">
                        <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-widest text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800 inline-block">
                            Purchased Assets Vault
                        </span>
                        <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight mt-2 mb-1">
                            My Orders 📦
                        </h1>
                        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm font-medium">
                            Access your purchased accounts and instant delivery vault.
                        </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={() => setShowPasswordBox(!showPasswordBox)}
                            className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 px-3 py-2 rounded-2xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-emerald-500 flex items-center gap-1.5"
                        >
                            <Lock size={14} /> Security
                        </button>
                        <div className="bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 px-3.5 sm:px-4 py-2 rounded-2xl flex items-center gap-2 shadow-sm">
                            <Package size={18} />
                            <span className="font-extrabold text-sm">{orders.length}</span>
                        </div>
                    </div>
                </div>

                {showPasswordBox && (
                    <form onSubmit={handleChangePassword} className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl p-5 mb-6 shadow-sm space-y-3">
                        <div className="flex justify-between items-center">
                            <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
                                <Lock size={16} className="text-emerald-600" /> Change Account Password
                            </h3>
                            <button type="button" onClick={() => setShowPasswordBox(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={16} />
                            </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input
                                type="password"
                                required
                                placeholder="Current password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                className="bg-slate-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
                            />
                            <input
                                type="password"
                                required
                                minLength={6}
                                placeholder="New password (min 6 chars)"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="bg-slate-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
                            />
                        </div>
                        <button disabled={savingPassword} type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl disabled:opacity-60">
                            {savingPassword ? 'Updating...' : 'Update Password'}
                        </button>
                    </form>
                )}

                {loading ? (
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="bg-white dark:bg-slate-900 rounded-2xl h-28 animate-pulse border border-gray-100 dark:border-slate-800" />
                        ))}
                    </div>
                ) : (Array.isArray(orders) && orders.length > 0) ? (
                    <div className="space-y-4">
                        {orders.map((order) => {
                            const creds = order.deliveredCredentials || '';
                            const canClaimWarranty = order.status === 'completed' && (!order.warrantyStatus || order.warrantyStatus === 'none') && isWithin24Hours(order);

                            return (
                                <div key={order._id} className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-gray-100 dark:border-slate-800 shadow-sm relative overflow-hidden">
                                    <div className="flex justify-between items-start gap-2.5 mb-3">
                                        <div className="flex gap-2.5 sm:gap-3 items-center min-w-0 flex-1">
                                            <div className="w-10 h-10 sm:w-11 sm:h-11 bg-emerald-600 text-white rounded-xl flex items-center justify-center font-black text-base uppercase shrink-0 shadow-sm">
                                                {order.account?.platform ? order.account.platform[0] : 'L'}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <h3 className="font-extrabold text-slate-900 dark:text-white text-sm md:text-base leading-snug line-clamp-1">
                                                    {order.account?.title || 'Account Listing'}
                                                    {order.quantity > 1 && (
                                                        <span className="ml-2 text-xs bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full">
                                                            x{order.quantity}
                                                        </span>
                                                    )}
                                                </h3>
                                                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mt-0.5 truncate">
                                                    Order ID: {order.orderId}
                                                    {order.totalPrice ? ` • ₦${order.totalPrice.toLocaleString()}` : ''}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex flex-col items-end gap-1 shrink-0">
                                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                                order.status === 'completed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' :
                                                order.status === 'pending' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                                            }`}>
                                                {order.status}
                                            </span>
                                            <p className="text-[11px] text-slate-400 dark:text-slate-500 font-bold">{new Date(order.createdAt).toLocaleDateString()}</p>
                                        </div>
                                    </div>

                                    {order.status === 'completed' && creds && (
                                        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-slate-800">
                                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                                                <p className="text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-1">
                                                    <ShieldCheck size={14} className="text-emerald-600 dark:text-emerald-400" /> Instant Delivery Vault
                                                </p>
                                                {canClaimWarranty && (
                                                    <button
                                                        onClick={() => setWarrantyOrder(order)}
                                                        className="text-[11px] font-extrabold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
                                                    >
                                                        <AlertTriangle size={12} /> Report Issue (24h Warranty)
                                                    </button>
                                                )}
                                            </div>
                                            <div className="flex items-start justify-between gap-3 bg-emerald-50/50 dark:bg-slate-800/80 border border-emerald-100 dark:border-slate-700 p-3 rounded-xl shadow-inner">
                                                <code className="text-slate-900 dark:text-slate-200 font-mono text-xs whitespace-pre-wrap break-all select-all font-bold max-h-40 overflow-y-auto flex-1">
                                                    {creds}
                                                </code>
                                                <button
                                                    onClick={() => copyToClipboard(creds, order._id)}
                                                    className="shrink-0 bg-white dark:bg-slate-700 border border-emerald-200 dark:border-slate-600 p-2 rounded-lg text-emerald-600 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white transition-colors shadow-xs active:scale-95"
                                                    title="Copy Credentials"
                                                >
                                                    {copiedId === order._id ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
                                                </button>
                                            </div>

                                            {order.warrantyStatus && order.warrantyStatus !== 'none' && (
                                                <div className={`mt-3 p-3 rounded-xl text-xs font-semibold border ${
                                                    order.warrantyStatus === 'replaced'
                                                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                                                        : order.warrantyStatus === 'rejected'
                                                            ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                                                            : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                                                }`}>
                                                    <span className="uppercase font-black">Warranty {order.warrantyStatus}: </span>
                                                    {order.warrantyResponse || order.warrantyNote}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {order.status === 'pending' && (
                                        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-slate-800 flex items-center gap-2 text-amber-600 dark:text-amber-400 text-xs font-extrabold">
                                            <Clock size={16} /> Automated delivery in progress...
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-6 shadow-sm">
                        <Package size={48} className="mx-auto mb-4 text-slate-300 dark:text-slate-700" />
                        <p className="text-slate-900 dark:text-white font-black text-base mb-1">No Orders Found</p>
                        <p className="text-slate-500 dark:text-slate-400 text-xs mb-4">You haven't purchased any accounts or digital assets yet.</p>
                        <Link to="/shop" className="text-white font-extrabold text-xs bg-emerald-600 hover:bg-emerald-700 px-6 py-3 rounded-xl inline-block shadow-md shadow-emerald-600/20 transition-all active:scale-95">
                            Explore Marketplace Now
                        </Link>
                    </div>
                )}
            </div>

            {warrantyOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border border-gray-100 dark:border-slate-800">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-black text-lg text-slate-900 dark:text-white">24h Warranty Claim</h3>
                            <button onClick={() => setWarrantyOrder(null)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                            Order <span className="font-mono font-bold text-slate-700 dark:text-slate-200">{warrantyOrder.orderId}</span> — describe the invalid login or restriction issue so an admin can replace it.
                        </p>
                        <form onSubmit={handleWarrantySubmit} className="space-y-4">
                            <textarea
                                required
                                rows={4}
                                value={warrantyNote}
                                onChange={(e) => setWarrantyNote(e.target.value)}
                                placeholder="e.g., Incorrect password / checkpoint locked upon first login..."
                                className="w-full bg-slate-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl p-3 text-sm outline-none focus:border-emerald-500"
                            />
                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setWarrantyOrder(null)} className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 border border-gray-200 dark:border-slate-700">
                                    Cancel
                                </button>
                                <button disabled={submittingWarranty} type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-xs font-black disabled:opacity-60">
                                    {submittingWarranty ? 'Submitting...' : 'Submit Claim'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
