import { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { SettingsContext } from '../context/SettingsContext';
import API from '../services/api';
import { toast } from 'react-hot-toast';
import { Copy, PlusCircle, CheckCircle, ShieldCheck, AlertTriangle, AlertOctagon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Wallet = () => {
    const { user, fetchUser } = useContext(AuthContext);
    const navigate = useNavigate();
    const [amount, setAmount] = useState('');
    const [paymentProof, setPaymentProof] = useState('');
    const [uploading, setUploading] = useState(false);
    const [loading, setLoading] = useState(false);
    const [transactions, setTransactions] = useState([]);

    const { settings } = useContext(SettingsContext);

    const fetchTransactions = async () => {
        try {
            const { data } = await API.get('/transactions/my');
            setTransactions(data);
        } catch (error) {
            console.error("Failed to load transactions:", error);
        }
    };

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        fetchTransactions();
        if (fetchUser) fetchUser();
    }, [navigate]);

    const uploadFileHandler = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const uploadData = new FormData();
        uploadData.append('image', file);
        setUploading(true);

        try {
            const { data } = await API.post('/upload', uploadData, {
                headers: { 'Content-Type': 'multipart/form-data', },
            });
            setPaymentProof(data);
            toast.success('Proof Uploaded Successfully');
            setUploading(false);
        } catch (error) {
            toast.error('Image upload failed');
            setUploading(false);
        }
    };

    const handleDeposit = async (e) => {
        e.preventDefault();
        if (!amount || amount < 500) return toast.error('Minimum deposit is ₦500');
        if (!paymentProof) return toast.error('Please upload proof of payment');

        setLoading(true);
        try {
            await API.post('/transactions/deposit', { amount, paymentProof });
            toast.success('Deposit request sent! Awaiting admin approval.');
            setAmount('');
            setPaymentProof('');
            fetchTransactions();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Deposit failed');
        }
        setLoading(false);
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        toast.success('Copied to clipboard!');
    };

    if (!user) return null;

    return (
        <div className="bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-900 dark:text-slate-100 transition-colors duration-300 pb-32">
            <div className="px-3 sm:px-4 pt-5 sm:pt-8 max-w-lg mx-auto">
                <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-slate-900 dark:text-white mb-5 sm:mb-6">
                    Fund Wallet 💳
                </h1>

                {/* Balance Card */}
                <div className="bg-gradient-to-tr from-emerald-600 via-emerald-700 to-teal-800 rounded-3xl p-5 sm:p-6 text-white shadow-xl mb-6 sm:mb-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-36 h-36 bg-white opacity-10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3" />
                    <p className="text-emerald-100 font-bold text-xs uppercase tracking-widest mb-1">Available Balance</p>
                    <h2 className="text-3xl sm:text-4xl font-black tracking-tight">₦{user.balance?.toLocaleString() || '0.00'}</h2>
                </div>

                {/* Bank Guidelines & Account Details */}
                <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-3xl p-4 sm:p-6 shadow-sm mb-6 sm:mb-8 relative overflow-hidden">
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="bg-emerald-600 text-white p-2 rounded-xl shadow-md">
                                <ShieldCheck size={20} fill="currentColor" />
                            </div>
                            <h3 className="font-black text-slate-900 dark:text-white uppercase tracking-tight text-base">Deposit Guidelines</h3>
                        </div>

                        {/* OPay Warning Card */}
                        <div className="bg-rose-500/10 dark:bg-rose-500/20 border-2 border-rose-500/50 rounded-2xl p-4 mb-5 shadow-sm">
                            <div className="flex items-start gap-3">
                                <div className="bg-rose-600 text-white p-2 rounded-xl shrink-0 mt-0.5 shadow-md shadow-rose-600/30">
                                    <AlertOctagon size={20} />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-xs font-black text-rose-700 dark:text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                                        ⛔ WARNING: DO NOT PAY WITH OPAY
                                    </h4>
                                    <p className="text-xs text-rose-950 dark:text-rose-200 font-bold leading-relaxed">
                                        Please <span className="underline underline-offset-2 font-black text-rose-600 dark:text-rose-400">DO NOT</span> send payments or wallet funding deposits using <span className="font-black text-rose-900 dark:text-rose-100 bg-rose-200/80 dark:bg-rose-900/60 px-1.5 py-0.5 rounded">OPay</span>. 
                                        OPay transfers are currently experiencing severe network delays and gateway rejections.
                                    </p>
                                    <p className="text-[11px] text-rose-800 dark:text-rose-300 font-extrabold italic">
                                        💡 Recommended: Use Kuda, Moniepoint, PalmPay, GTBank, Access, Zenith, or any other standard commercial bank.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Notice Box */}
                        <div className="bg-emerald-50/70 dark:bg-emerald-950/40 border-l-4 border-emerald-500 rounded-r-xl p-4 mb-5">
                            <h4 className="text-xs font-black text-emerald-700 dark:text-emerald-300 uppercase mb-1">⚠️ Important notice:</h4>
                            <p className="text-xs leading-relaxed text-emerald-900 dark:text-emerald-200 font-semibold">
                                Transfer to the official bank account below and upload your receipt for instant wallet crediting.
                            </p>
                        </div>

                        {/* Bank Box */}
                        <div className="bg-emerald-50/50 dark:bg-slate-800/60 border border-emerald-100 dark:border-slate-700/60 rounded-2xl p-4">
                             <h4 className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase mb-3 tracking-widest text-center">Transfer Details</h4>
                            <div className="grid grid-cols-1 gap-3">
                                <div className="flex justify-between items-center gap-2 text-xs font-bold">
                                    <span className="text-slate-500 dark:text-slate-400 uppercase text-[10px] shrink-0">Bank Name</span>
                                    <span className="text-emerald-700 dark:text-emerald-300 uppercase font-black text-right break-words">{settings?.bankName || 'Loading...'}</span>
                                </div>
                                <div className="flex justify-between items-center gap-2 text-xs font-bold border-y border-emerald-100 dark:border-slate-700 py-2.5">
                                    <span className="text-slate-500 dark:text-slate-400 uppercase text-[10px] shrink-0">Account Name</span>
                                    <span className="text-slate-900 dark:text-white uppercase font-extrabold text-right break-words">{settings?.accountName || 'Loading...'}</span>
                                </div>
                                <div className="flex justify-between items-center gap-2 text-xs font-bold">
                                    <span className="text-slate-500 dark:text-slate-400 uppercase text-[10px] shrink-0">Account Number</span>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <span className="text-base sm:text-lg font-black text-emerald-700 dark:text-emerald-400 tracking-tighter">{settings?.accountNumber || 'Loading...'}</span>
                                        <button
                                            type="button"
                                            aria-label="Copy account number"
                                            onClick={() => copyToClipboard(settings?.accountNumber || '')}
                                            className="p-1.5 bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 rounded-lg shadow-sm border border-emerald-200 dark:border-slate-600 hover:bg-emerald-600 hover:text-white transition-all transform active:scale-90"
                                        >
                                            <Copy size={15} />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* OPay Warning Bar */}
                            <div className="mt-3 pt-2.5 border-t border-rose-200/60 dark:border-rose-900/40 flex items-center justify-center gap-1.5 text-rose-600 dark:text-rose-400 text-[11px] font-black uppercase tracking-tight">
                                <AlertTriangle size={14} className="shrink-0" />
                                <span>No OPay Transfers Allowed • Use Other Banks</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Deposit Form */}
                <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm mb-10">
                    <h3 className="font-black text-base mb-4 text-slate-900 dark:text-white">Confirm Deposit</h3>
                    <form onSubmit={handleDeposit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">Amount Sent (₦)</label>
                            <input
                                type="number"
                                className="w-full bg-slate-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-base sm:text-sm text-slate-900 dark:text-white font-extrabold focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                                placeholder="E.g. 5000"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">Payment Receipt Screenshot</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={uploadFileHandler}
                                className="w-full text-xs text-slate-500 dark:text-slate-400 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-emerald-100 dark:file:bg-slate-800 file:text-emerald-700 dark:file:text-emerald-300 hover:file:bg-emerald-200 cursor-pointer"
                                required={!paymentProof}
                            />
                            {uploading && <p className="text-xs text-emerald-600 font-bold mt-2 animate-pulse">Uploading proof image...</p>}
                            {paymentProof && (
                                <div className="mt-3 space-y-2">
                                    <p className="text-xs text-emerald-600 font-bold flex items-center gap-1"><CheckCircle size={14} /> Receipt attached</p>
                                    <img src={paymentProof} alt="Payment receipt preview" className="max-h-40 rounded-xl border border-emerald-200 dark:border-slate-700 object-contain" />
                                </div>
                            )}
                        </div>
                        <button disabled={loading || uploading} type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-emerald-600/20 transition-all mt-4 flex items-center justify-center gap-2 active:scale-95">
                            {loading ? 'Processing...' : <><PlusCircle size={18} /> Submit Deposit</>}
                        </button>
                    </form>
                </div>

                {/* History */}
                <h3 className="font-black text-base mb-4 text-slate-900 dark:text-white">Recent Wallet History</h3>
                <div className="space-y-3">
                    {transactions.length === 0 ? (
                        <p className="text-slate-400 text-xs text-center py-6 bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800">
                            No recent transactions found
                        </p>
                    ) : (
                        transactions.map(tx => (
                            <div key={tx._id} className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-4 rounded-2xl flex justify-between items-center gap-3 shadow-sm">
                                <div className="min-w-0 flex-1">
                                    <p className="font-black text-xs text-slate-900 dark:text-white capitalize mb-1 truncate">{tx.description}</p>
                                    <p className="text-[11px] text-slate-400 font-bold">
                                        {new Date(tx.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                                <div className="text-right shrink-0">
                                    <p className={`font-black text-sm tracking-tight ${tx.type === 'deposit' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                                        {tx.type === 'deposit' ? '+' : '-'}₦{tx.amount.toLocaleString()}
                                    </p>
                                    <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded-full inline-block ${tx.status === 'completed' || tx.status === 'approved' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : tx.status === 'pending' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'}`}>
                                        {tx.status}
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default Wallet;

