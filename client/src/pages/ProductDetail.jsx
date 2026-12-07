import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Wallet, CheckCircle, ChevronRight, HelpCircle, User as UserIcon, ShieldCheck, Minus, Plus } from 'lucide-react';
import { toast } from 'react-hot-toast';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import PlatformIcon from '../components/PlatformIcon';
import { optimizeImageUrl, isVideoUrl } from '../utils/media';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, fetchUser } = useContext(AuthContext);

    const [account, setAccount] = useState(null);
    const [loading, setLoading] = useState(true);
    const [placingOrder, setPlacingOrder] = useState(false);
    const [activeMediaIndex, setActiveMediaIndex] = useState(0);
    const [imgFailed, setImgFailed] = useState(false);
    const [quantity, setQuantity] = useState(1);
    const [currentUser, setCurrentUser] = useState(user);

    useEffect(() => {
        if (user) {
            API.get('/users/profile').then(res => setCurrentUser(res.data)).catch(() => {});
        } else {
            setCurrentUser(null);
        }
    }, [user]);

    useEffect(() => {
        const fetchAccount = async () => {
            try {
                const { data } = await API.get(`/accounts/${id}`);
                setAccount(data);
                setQuantity(1);
                setActiveMediaIndex(0);
                setImgFailed(false);
            } catch (error) {
                toast.error('Account not found');
                navigate('/shop');
            }
            setLoading(false);
        };
        fetchAccount();
    }, [id, navigate]);

    const totalPrice = (account?.price || 0) * quantity;
    const availableBalance = currentUser?.balance ?? user?.balance ?? 0;

    const handlePurchase = async () => {
        if (!user) {
            toast.error('Please login to continue');
            navigate('/login');
            return;
        }

        if (availableBalance < totalPrice) {
            toast.error('Insufficient balance. Fund wallet first.');
            navigate('/wallet');
            return;
        }

        setPlacingOrder(true);
        try {
            await API.post('/orders', { accountId: account._id, quantity });
            toast.success('Purchase successful! Credentials saved in your Orders.');

            if (fetchUser) {
                await fetchUser();
            }
            const res = await API.get('/users/profile');
            setCurrentUser(res.data);
            navigate('/dashboard');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to place order');
        } finally {
            setPlacingOrder(false);
        }
    };

    if (loading) {
        return <div className="pt-28 pb-20 text-center font-extrabold text-emerald-600 dark:text-emerald-400 animate-pulse">Loading Product Details...</div>;
    }

    if (!account) return null;

    let platColor = 'bg-emerald-600';
    const plat = (account?.platform || '').toLowerCase();
    if (plat.includes('facebook')) platColor = 'bg-[#1877F2]';
    if (plat.includes('twitter')) platColor = 'bg-black dark:bg-slate-800';
    if (plat.includes('instagram')) platColor = 'bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600';
    if (plat.includes('tools')) platColor = 'bg-emerald-700';

    const mediaList = account.media && account.media.length > 0
        ? account.media
        : (account.image ? [account.image] : []);
    const activeMediaUrl = mediaList[activeMediaIndex] || mediaList[0] || '';
    const isActiveVideo = isVideoUrl(activeMediaUrl);
    const optimizedActiveImage = activeMediaUrl && !isActiveVideo ? optimizeImageUrl(activeMediaUrl, 720) : '';

    return (
        <div className="bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-900 dark:text-slate-100 transition-colors duration-300 pb-28 md:pb-16">
            {/* Nav Header */}
            <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-3 sm:px-4 py-3 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between gap-2 sticky top-[54px] sm:top-[61px] z-40">
                <button type="button" onClick={() => navigate(-1)} aria-label="Go back" className="p-2 rounded-xl bg-emerald-50 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 border border-emerald-100 dark:border-slate-700 transition-colors shrink-0">
                    <ArrowLeft size={18} />
                </button>
                <h2 className="font-black text-xs sm:text-sm md:text-base text-slate-900 dark:text-white truncate px-2 min-w-0 flex-1 text-center">{account.title}</h2>
                <div className="w-9 shrink-0" />
            </div>

            <div className="max-w-xl mx-auto pt-4 px-3 sm:px-4">
                {/* Product Main Display */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl p-2.5 sm:p-3 border border-gray-100 dark:border-slate-800 shadow-sm mb-5 sm:mb-6">
                    <div className={`${platColor} w-full rounded-2xl flex items-center justify-center relative overflow-hidden aspect-video max-h-[340px] bg-black/10`}>
                        {isActiveVideo && activeMediaUrl ? (
                            <video
                                src={activeMediaUrl}
                                className="w-full h-full max-h-[340px] object-contain"
                                controls
                                muted
                                playsInline
                                preload="metadata"
                            />
                        ) : optimizedActiveImage && !imgFailed ? (
                            <img
                                src={optimizedActiveImage}
                                alt={account.title}
                                decoding="async"
                                className="w-full h-full max-h-[340px] object-contain"
                                onError={() => setImgFailed(true)}
                            />
                        ) : (
                            <div className="w-full h-full bg-gradient-to-br from-emerald-900 via-slate-900 to-slate-950 flex flex-col items-center justify-center gap-2 p-4">
                                <PlatformIcon platform={account.platform || account.type} className="w-16 h-16" iconSize={32} />
                                <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-300">
                                    {account.platform || 'Verified Asset'}
                                </span>
                            </div>
                        )}
                        <div className="absolute inset-x-3 top-3 flex justify-between items-start gap-2 drop-shadow-md z-10">
                            <span className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-black text-[10px] px-2.5 py-1 rounded-full tracking-widest uppercase shadow-sm">
                                {account.platform}
                            </span>
                            <span className="bg-emerald-600 text-white font-black text-[10px] px-2.5 py-1 rounded-full tracking-normal flex items-center gap-1 shadow-sm border border-emerald-400">
                                <CheckCircle size={12} /> {account.quality || 99}% Quality
                            </span>
                        </div>
                    </div>

                    {mediaList.length > 1 && (
                        <div className="flex gap-2 overflow-x-auto py-3 px-1 no-scrollbar snap-x mt-2">
                            {mediaList.map((url, idx) => {
                                const isUrlVideo = isVideoUrl(url);
                                return (
                                    <button
                                        key={idx}
                                        type="button"
                                        onClick={() => { setActiveMediaIndex(idx); setImgFailed(false); }}
                                        className={`w-14 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all bg-black flex items-center justify-center snap-start ${
                                            activeMediaIndex === idx ? 'border-emerald-600 scale-105 shadow-md' : 'border-gray-200 opacity-60 hover:opacity-100'
                                        }`}
                                    >
                                        {isUrlVideo ? (
                                            <video src={url} className="w-full h-full object-cover" muted playsInline preload="metadata" />
                                        ) : (
                                            <img
                                                src={optimizeImageUrl(url, 120, 120)}
                                                alt=""
                                                loading="lazy"
                                                decoding="async"
                                                className="w-full h-full object-cover"
                                            />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    <div className="p-3 sm:p-4 space-y-4">
                        <div>
                            <h1 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-tight mb-2">{account.title}</h1>
                            <p className="text-slate-600 dark:text-slate-300 text-xs md:text-sm leading-relaxed whitespace-pre-line">{account.description}</p>
                        </div>

                        {/* Price Details Block */}
                        <div className="bg-emerald-700 dark:bg-slate-800 text-white rounded-2xl p-4 sm:p-5 shadow-md">
                            <div className="flex justify-between items-center gap-2 mb-2">
                                <span className="text-xs font-bold text-emerald-100 dark:text-slate-400">Price Per Unit</span>
                                <span className="font-black text-xl sm:text-2xl tracking-tight text-white">₦{account.price.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center gap-2 pt-2 border-t border-white/20">
                                <span className="text-xs font-bold text-emerald-100 dark:text-slate-400">Available Stock</span>
                                <span className={`font-black text-[11px] uppercase tracking-widest px-3 py-1 rounded-full ${account.stock > 0 ? 'bg-white/20 text-white border border-white/30' : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'}`}>
                                    {account.stock} Pcs
                                </span>
                            </div>
                        </div>

                        {/* Warranty Guarantee notice */}
                        <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20">
                            <ShieldCheck size={18} className="shrink-0" />
                            <span>100% Replacement Warranty: Invalid logins replaced within 24 hours.</span>
                        </div>
                    </div>
                </div>

                {/* Checkout Block */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-gray-100 dark:border-slate-800 shadow-sm">
                    {account.stock <= 0 ? (
                        <div className="text-center font-black text-rose-500 py-4">
                            Out of Stock
                        </div>
                    ) : !user ? (
                        <div className="text-center">
                            <UserIcon className="mx-auto mb-2 text-emerald-600 dark:text-emerald-400" size={32} />
                            <p className="text-slate-500 dark:text-slate-400 font-bold text-xs mb-4">Please log in to your account to complete purchase.</p>
                            <Link to="/login" className="block w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 sm:py-4 rounded-2xl font-black text-sm text-center shadow-lg shadow-emerald-600/20">
                                Login To Purchase
                            </Link>
                        </div>
                    ) : (
                        <div>
                            {/* Wallet Info Summary */}
                            <div className="flex items-center justify-between gap-2 mb-5 pb-4 border-b border-gray-100 dark:border-slate-800 cursor-pointer" onClick={() => navigate('/wallet')}>
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="bg-emerald-50 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 p-2.5 rounded-full border border-emerald-100 dark:border-slate-700 shrink-0">
                                        <Wallet size={20} />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Wallet Balance</p>
                                        <p className="font-black text-base text-slate-900 dark:text-white truncate">₦{availableBalance.toLocaleString()}</p>
                                    </div>
                                </div>
                                <ChevronRight size={18} className="text-slate-400 shrink-0" />
                            </div>

                            {/* Quantity Selector */}
                            {account.stock > 1 && (
                                <div className="flex items-center justify-between gap-2 mb-5 pb-4 border-b border-gray-100 dark:border-slate-800">
                                    <div>
                                        <p className="text-xs font-black text-slate-700 dark:text-slate-200">Select Quantity</p>
                                        <p className="text-[11px] text-slate-400 font-semibold">Max {account.stock} available</p>
                                    </div>
                                    <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800 p-1.5 rounded-xl border border-gray-200 dark:border-slate-700 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                            aria-label="Decrease quantity"
                                            className="p-1.5 rounded-lg bg-white dark:bg-slate-700 text-slate-700 dark:text-white shadow-sm hover:bg-emerald-50 dark:hover:bg-slate-600"
                                        >
                                            <Minus size={14} />
                                        </button>
                                        <span className="font-black text-sm w-6 text-center">{quantity}</span>
                                        <button
                                            type="button"
                                            onClick={() => setQuantity(q => Math.min(account.stock, q + 1))}
                                            aria-label="Increase quantity"
                                            className="p-1.5 rounded-lg bg-white dark:bg-slate-700 text-slate-700 dark:text-white shadow-sm hover:bg-emerald-50 dark:hover:bg-slate-600"
                                        >
                                            <Plus size={14} />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Buy Logic */}
                            {availableBalance < totalPrice ? (
                                <div>
                                    <div className="flex items-center justify-center gap-2 text-rose-600 dark:text-rose-400 font-extrabold mb-4 bg-rose-50 dark:bg-rose-950/40 py-3 px-3 rounded-xl border border-rose-200 dark:border-rose-900 text-xs text-center">
                                        <HelpCircle size={16} className="shrink-0" /> Insufficient Balance for ₦{totalPrice.toLocaleString()}
                                    </div>
                                    <Link to="/wallet" className="block w-full text-center bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 sm:py-4 rounded-2xl font-black text-xs uppercase tracking-wider shadow-lg shadow-emerald-600/25">
                                        Fund Wallet Now
                                    </Link>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={handlePurchase}
                                    disabled={placingOrder}
                                    className="w-full bg-emerald-600 hover:bg-emerald-700 transition-all text-white py-3.5 sm:py-4 rounded-2xl font-black text-sm shadow-xl shadow-emerald-600/20 disabled:opacity-50 flex items-center justify-center gap-2 active:scale-95"
                                >
                                    {placingOrder ? 'Processing Order...' : `Buy ${quantity > 1 ? `${quantity}x ` : ''}Now • ₦${totalPrice.toLocaleString()}`}
                                    {!placingOrder && <ChevronRight size={18} />}
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductDetail;
