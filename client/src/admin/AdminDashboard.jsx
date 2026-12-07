import { useState, useEffect } from 'react';
import API from '../services/api';
import {
    Users, ShoppingCart, Tag, BarChart3,
    Settings, Check, X, Edit, Trash2,
    Plus, ExternalLink, RefreshCw, MessageSquare, ShieldAlert
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import AddListingModal from './AddListingModal';
import SupportTab from './SupportTab';
import SettingsTab from './SettingsTab';
import UsersTab from './UsersTab';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [orders, setOrders] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [chats, setChats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [listingToEdit, setListingToEdit] = useState(null);

    const handleEditClick = (listing) => {
        setListingToEdit(listing);
        setIsAddModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsAddModalOpen(false);
        setListingToEdit(null);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const results = await Promise.allSettled([
                API.get('/orders'),
                API.get('/accounts/admin/all'),
                API.get('/transactions'),
                API.get('/chats')
            ]);
            const [oRes, aRes, tRes, cRes] = results;
            const labels = ['orders', 'accounts', 'transactions', 'chats'];
            const failed = [];

            if (oRes.status === 'fulfilled') setOrders(oRes.value.data);
            else failed.push({ name: labels[0], err: oRes.reason });

            if (aRes.status === 'fulfilled') setAccounts(aRes.value.data);
            else failed.push({ name: labels[1], err: aRes.reason });

            if (tRes.status === 'fulfilled') setTransactions(tRes.value.data);
            else failed.push({ name: labels[2], err: tRes.reason });

            if (cRes.status === 'fulfilled') setChats(cRes.value.data);
            else failed.push({ name: labels[3], err: cRes.reason });

            if (failed.length > 0) {
                console.error('Admin data fetch errors:', failed.map(f => ({
                    endpoint: f.name,
                    status: f.err?.response?.status,
                    message: f.err?.response?.data?.message || f.err?.message
                })));
                const firstErr = failed[0].err;
                const status = firstErr?.response?.status;
                toast.error(
                    status === 401 || status === 403
                        ? 'Session expired or unauthorized. Please log in again.'
                        : `Failed to fetch ${failed.map(f => f.name).join(', ')} (${status || 'network error'})`
                );
            }
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, payload) => {
        try {
            const body = typeof payload === 'string' ? { status: payload } : payload;
            await API.put(`/orders/${id}/status`, body);
            toast.success('Order updated successfully');
            fetchData();
        } catch (error) {
            toast.error('Failed to update order');
        }
    };

    const handleDepositStatus = async (id, status) => {
        try {
            await API.put(`/transactions/${id}/status`, { status });
            toast.success(`Deposit ${status} successfully`);
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update deposit');
        }
    };

    const handleDeleteAccount = async (id) => {
        if (window.confirm('Are you sure you want to delete this listing?')) {
            try {
                await API.delete(`/accounts/${id}`);
                toast.success('Listing deleted');
                fetchData();
            } catch (error) {
                toast.error('Delete failed');
            }
        }
    };

    const orderAlertCount = (Array.isArray(orders) ? orders : []).filter(
        o => o.status === 'pending' || o.warrantyStatus === 'requested'
    ).length;

    return (
        <div className="pt-8 md:pt-12 pb-32 px-4 sm:px-6 max-w-7xl mx-auto bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-900 dark:text-white transition-colors duration-300">
            <div className="mb-8 md:mb-10 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl md:text-4xl font-black bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent tracking-tight leading-tight">Admin Hub</h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">Control orders, assets, warranty claims, and deposits.</p>
                </div>
                <button onClick={fetchData} className="bg-white dark:bg-slate-900 p-3 rounded-xl shadow-sm hover:text-emerald-600 border border-slate-100 dark:border-slate-800 transition-colors">
                    <RefreshCw size={20} className={loading ? 'animate-spin text-emerald-600' : ''} />
                </button>
            </div>

            <div className="flex flex-col lg:grid lg:grid-cols-5 gap-6 md:gap-8">
                {/* Sidebar / Tabs */}
                <div className="lg:col-span-1 flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-4 lg:pb-0 no-scrollbar snap-x snap-mandatory">
                    <TabButton id="overview" active={activeTab} set={setActiveTab} icon={<BarChart3 size={18} />} label="Stats" />
                    <TabButton id="orders" active={activeTab} set={setActiveTab} icon={<ShoppingCart size={18} />} label="Orders" count={orderAlertCount} />
                    <TabButton id="deposits" active={activeTab} set={setActiveTab} icon={<Users size={18} />} label="Payments" count={(Array.isArray(transactions) ? transactions : []).filter(t => t.status === 'pending').length} />
                    <TabButton id="users" active={activeTab} set={setActiveTab} icon={<Users size={18} />} label="Users" />
                    <TabButton id="support" active={activeTab} set={setActiveTab} icon={<MessageSquare size={18} />} label="Support" count={(Array.isArray(chats) ? chats : []).reduce((acc, curr) => acc + (curr.unreadCountAdmin || 0), 0)} />
                    <TabButton id="accounts" active={activeTab} set={setActiveTab} icon={<Tag size={18} />} label="Products" />
                    <TabButton id="settings" active={activeTab} set={setActiveTab} icon={<Settings size={18} />} label="Settings" />
                </div>

                {/* Content */}
                <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-3xl min-h-[600px] border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden">
                    {activeTab === 'overview' && <OverviewTab orders={orders} accounts={accounts} transactions={transactions} />}
                    {activeTab === 'orders' && <OrdersTab orders={orders} onUpdate={handleStatusUpdate} />}
                    {activeTab === 'deposits' && <DepositsTab transactions={transactions} onUpdate={handleDepositStatus} />}
                    {activeTab === 'users' && <UsersTab />}
                    {activeTab === 'accounts' && <AccountsTab accounts={accounts} onDelete={handleDeleteAccount} onAdd={() => setIsAddModalOpen(true)} onEdit={handleEditClick} />}
                    {activeTab === 'support' && <SupportTab />}
                    {activeTab === 'settings' && <SettingsTab />}
                </div>
            </div>
            <AddListingModal isOpen={isAddModalOpen} onClose={handleCloseModal} onSuccess={fetchData} listing={listingToEdit} />
        </div>
    );
};

const TabButton = ({ id, active, set, icon, label, count }) => (
    <button
        onClick={() => set(id)}
        className={`flex-shrink-0 lg:w-full flex items-center justify-between px-5 py-3 lg:px-6 lg:py-4 rounded-2xl transition-all snap-start ${
            active === id
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20 lg:scale-[1.02] z-10'
                : 'bg-white dark:bg-slate-900 lg:bg-transparent lg:dark:bg-transparent border border-gray-100 dark:border-slate-800 lg:border-none hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-500 dark:text-slate-400'
        }`}
    >
        <div className="flex items-center gap-2 lg:gap-3">
            {icon}
            <span className="font-bold text-sm lg:text-base whitespace-nowrap">{label}</span>
        </div>
        {count > 0 && <span className="bg-red-500 text-[10px] text-white px-2 py-0.5 rounded-full font-bold ml-2 lg:ml-0">{count}</span>}
    </button>
);

const OverviewTab = ({ orders, accounts, transactions }) => {
    const safeOrders = Array.isArray(orders) ? orders : [];
    const safeAccounts = Array.isArray(accounts) ? accounts : [];
    const safeTx = Array.isArray(transactions) ? transactions : [];
    return (
        <div className="p-6 md:p-8">
            <h2 className="text-2xl font-bold mb-8 text-slate-900 dark:text-white">Performance Stats</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard label="Pending Orders" value={safeOrders.filter(o => o.status === 'pending').length} color="text-amber-500" />
                <StatCard label="Warranty Claims" value={safeOrders.filter(o => o.warrantyStatus === 'requested').length} color="text-rose-500" />
                <StatCard label="Pending Deposits" value={safeTx.filter(t => t.status === 'pending').length} color="text-emerald-500" />
                <StatCard label="Active Listings" value={safeAccounts.length} color="text-teal-500" />
            </div>
        </div>
    );
};

const StatCard = ({ label, value, color }) => (
    <div className="bg-slate-50 dark:bg-slate-800/60 p-6 rounded-2xl border border-gray-200 dark:border-slate-700/60 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-slate-400 mb-2">{label}</p>
        <p className={`text-4xl font-bold ${color}`}>{value}</p>
    </div>
);

const OrdersTab = ({ orders, onUpdate }) => {
    const [warrantyModalOrder, setWarrantyModalOrder] = useState(null);
    const [replacementCreds, setReplacementCreds] = useState('');
    const [warrantyResp, setWarrantyResp] = useState('');

    const openWarrantyModal = (order) => {
        setWarrantyModalOrder(order);
        setReplacementCreds(order.deliveredCredentials || '');
        setWarrantyResp('');
    };

    const submitWarranty = async (warrantyStatus) => {
        if (!warrantyModalOrder) return;
        await onUpdate(warrantyModalOrder._id, {
            warrantyStatus,
            warrantyResponse: warrantyResp,
            ...(warrantyStatus === 'replaced' && replacementCreds.trim() ? { deliveredCredentials: replacementCreds } : {})
        });
        setWarrantyModalOrder(null);
    };

    return (
        <div className="overflow-x-auto p-4">
            <h2 className="text-xl font-bold mb-4 px-2 text-slate-900 dark:text-white">Orders & Warranty Claims</h2>
            <table className="w-full text-left">
                <thead className="bg-gray-100 dark:bg-slate-800/70 text-gray-500 dark:text-gray-400 uppercase text-[10px] font-bold tracking-widest">
                    <tr>
                        <th className="px-6 py-4">Order ID</th>
                        <th className="px-6 py-4">Asset</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Warranty</th>
                        <th className="px-6 py-4">Action</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-800">
                    {(Array.isArray(orders) ? orders : []).map(order => (
                        <tr key={order._id} className="hover:bg-gray-50 dark:hover:bg-slate-800/40 transition-colors">
                            <td className="px-6 py-4 font-mono text-xs">{order.orderId}</td>
                            <td className="px-6 py-4">
                                <p className="text-sm font-bold text-slate-900 dark:text-white">
                                    {order.account?.title || 'Deleted Product'}
                                    {order.quantity > 1 && <span className="ml-1.5 text-xs text-emerald-500">x{order.quantity}</span>}
                                </p>
                                <p className="text-[11px] text-gray-500 dark:text-slate-400">{order.user?.name} ({order.user?.email})</p>
                            </td>
                            <td className="px-6 py-4">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                    order.status === 'completed' ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400' : 'bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400'
                                }`}>{order.status}</span>
                            </td>
                            <td className="px-6 py-4">
                                {order.warrantyStatus && order.warrantyStatus !== 'none' ? (
                                    <div>
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                            order.warrantyStatus === 'requested'
                                                ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
                                                : order.warrantyStatus === 'replaced'
                                                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                                        }`}>
                                            {order.warrantyStatus}
                                        </span>
                                        {order.warrantyNote && (
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 max-w-[200px] truncate" title={order.warrantyNote}>
                                                {order.warrantyNote}
                                            </p>
                                        )}
                                    </div>
                                ) : (
                                    <span className="text-xs text-slate-400">—</span>
                                )}
                            </td>
                            <td className="px-6 py-4 flex gap-2">
                                {order.status === 'pending' && (
                                    <>
                                        <button onClick={() => onUpdate(order._id, 'completed')} className="p-2 bg-green-500/20 text-green-500 rounded-lg hover:bg-green-500 transition-colors hover:text-white" title="Complete"><Check size={16} /></button>
                                        <button onClick={() => onUpdate(order._id, 'cancelled')} className="p-2 bg-red-500/20 text-red-500 rounded-lg hover:bg-red-500 transition-colors hover:text-white" title="Cancel"><X size={16} /></button>
                                    </>
                                )}
                                {order.warrantyStatus === 'requested' && (
                                    <button
                                        onClick={() => openWarrantyModal(order)}
                                        className="px-3 py-1.5 bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-lg text-xs font-bold hover:bg-amber-500 hover:text-white transition-colors flex items-center gap-1"
                                    >
                                        <ShieldAlert size={14} /> Review
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {warrantyModalOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Resolve Warranty ({warrantyModalOrder.orderId})</h3>
                            <button onClick={() => setWarrantyModalOrder(null)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
                        </div>
                        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200">
                            <strong>Buyer Note:</strong> {warrantyModalOrder.warrantyNote}
                        </div>
                        <div>
                            <label className="block text-xs font-bold mb-1 text-slate-600 dark:text-slate-300">Replacement Credentials (if replacing)</label>
                            <textarea
                                rows={3}
                                value={replacementCreds}
                                onChange={(e) => setReplacementCreds(e.target.value)}
                                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 font-mono text-xs outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold mb-1 text-slate-600 dark:text-slate-300">Admin Response Note</label>
                            <input
                                type="text"
                                value={warrantyResp}
                                onChange={(e) => setWarrantyResp(e.target.value)}
                                placeholder="e.g., Replaced with verified account"
                                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs outline-none"
                            />
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <button onClick={() => submitWarranty('rejected')} className="px-4 py-2 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 font-bold text-xs hover:bg-rose-600 hover:text-white">
                                Reject Claim
                            </button>
                            <button onClick={() => submitWarranty('replaced')} className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700">
                                Replace & Approve
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const AccountsTab = ({ accounts, onDelete, onAdd, onEdit }) => (
    <div className="p-4 md:p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Product Inventory</h2>
            <button onClick={onAdd} className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 py-3.5 px-6 text-sm font-black transition-all active:scale-95"><Plus size={18} /> POST NEW PRODUCT</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(Array.isArray(accounts) ? accounts : []).map(acc => (
                <div key={acc._id} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-700/60 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-4">
                        <img
                            src={acc.image || 'https://images.unsplash.com/photo-1555664424-778a1e5e1b48?auto=format&fit=crop&w=150&q=80'}
                            alt=""
                            className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                            onError={(e) => {
                                e.target.onerror = null;
                                const p = (acc.platform || acc.type || '').toLowerCase();
                                if (p.includes('tiktok')) e.target.src = 'https://images.unsplash.com/photo-1598128558393-70ff21433be0?auto=format&fit=crop&w=150&q=80';
                                else if (p.includes('facebook')) e.target.src = 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=150&q=80';
                                else if (p.includes('instagram')) e.target.src = 'https://images.unsplash.com/photo-1611262588024-d12430b98920?auto=format&fit=crop&w=150&q=80';
                                else if (p.includes('twitter') || p.includes('x')) e.target.src = 'https://images.unsplash.com/photo-1611605698335-8b1569810432?auto=format&fit=crop&w=150&q=80';
                                else e.target.src = 'https://images.unsplash.com/photo-1555664424-778a1e5e1b48?auto=format&fit=crop&w=150&q=80';
                            }}
                        />
                        <div>
                            <p className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">{acc.title}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                                ₦{acc.price?.toLocaleString()} • Stock: {acc.stock}
                                {Array.isArray(acc.credentialsPool) && acc.credentialsPool.length > 0 && ' (Pool)'}
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => onEdit(acc)} className="p-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl hover:bg-emerald-600 hover:text-white transition-colors" title="Edit Listing"><Edit size={16} /></button>
                        <button onClick={() => onDelete(acc._id)} className="p-2 bg-red-50 dark:bg-red-950/40 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-colors" title="Delete Listing"><Trash2 size={16} /></button>
                    </div>
                </div>
            ))}
        </div>
    </div>
);

const DepositsTab = ({ transactions, onUpdate }) => (
    <div className="overflow-x-auto p-4">
        <h2 className="text-xl font-bold mb-6 px-2 text-slate-900 dark:text-white">Wallet Funding Requests</h2>
        <table className="w-full text-left bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-400 uppercase text-[10px] font-bold tracking-widest border-b border-slate-100 dark:border-slate-800">
                <tr>
                    <th className="px-6 py-4 rounded-tl-xl">User</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Proof</th>
                    <th className="px-6 py-4 rounded-tr-xl">Action</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {(Array.isArray(transactions) ? transactions : []).map(tx => (
                    <tr key={tx._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-6 py-4">
                            <p className="text-sm font-bold text-slate-900 dark:text-white">{tx.user?.name}</p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">{tx.user?.email}</p>
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-900 dark:text-white tracking-tight">₦{tx.amount.toLocaleString()}</td>
                        <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${tx.status === 'completed' || tx.status === 'approved' ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300' : tx.status === 'rejected' ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300' : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                                }`}>{tx.status}</span>
                        </td>
                        <td className="px-6 py-4 text-emerald-600 dark:text-emerald-400 underline font-semibold text-sm">
                            {tx.paymentProof ? <a href={tx.paymentProof} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-emerald-800 dark:hover:text-emerald-300"><ExternalLink size={14} /> View</a> : 'None'}
                        </td>
                        <td className="px-6 py-4 flex gap-2">
                            {tx.status === 'pending' && (
                                <>
                                    <button onClick={() => onUpdate(tx._id, 'approved')} className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 p-2 rounded-lg hover:bg-emerald-600 hover:text-white transition-colors" title="Approve"><Check size={16} /></button>
                                    <button onClick={() => onUpdate(tx._id, 'rejected')} className="bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 p-2 rounded-lg hover:bg-red-600 hover:text-white transition-colors" title="Reject"><X size={16} /></button>
                                </>
                            )}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

export default AdminDashboard;
