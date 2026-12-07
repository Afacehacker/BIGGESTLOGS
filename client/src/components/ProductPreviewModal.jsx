import { useState } from 'react';
import { X, ShieldCheck, Zap, ShoppingCart, ArrowRight, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PlatformIcon from './PlatformIcon';
import { optimizeImageUrl, isVideoUrl } from '../utils/media';

const formatCurrency = (val) =>
    new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        minimumFractionDigits: 2,
    }).format(val || 0).replace('NGN', '₦');

const ProductPreviewModal = ({ account, onClose }) => {
    const navigate = useNavigate();
    const [imgFailed, setImgFailed] = useState(false);

    if (!account) return null;

    const handleBuyClick = () => {
        onClose();
        navigate(`/shop/${account._id}`);
    };

    const rawMediaUrl = account.image || (account.media && account.media.length > 0 ? account.media[0] : null);
    const isVideo = isVideoUrl(rawMediaUrl);
    const displayImage = rawMediaUrl && !isVideo ? optimizeImageUrl(rawMediaUrl, 640) : rawMediaUrl;

    return (
        <div
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md animate-fade-in"
            role="dialog"
            aria-modal="true"
        >
            <div
                className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl sm:rounded-3xl max-w-lg w-full p-4 sm:p-6 shadow-2xl relative overflow-hidden max-h-[90vh] overflow-y-auto no-scrollbar animate-scale-in"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close Button */}
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close preview"
                    className="absolute top-3.5 right-3.5 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors z-20"
                >
                    <X size={18} />
                </button>

                {/* PRODUCT PICTURE SHOWCASE BANNER */}
                <div className="relative w-full rounded-2xl overflow-hidden aspect-video bg-slate-950 mb-4 border border-gray-100 dark:border-slate-800 flex items-center justify-center">
                    {isVideo && rawMediaUrl ? (
                        <video
                            src={rawMediaUrl}
                            className="w-full h-full object-cover"
                            controls
                            muted
                            playsInline
                            preload="metadata"
                        />
                    ) : displayImage && !imgFailed ? (
                        <img
                            src={displayImage}
                            alt={account.title}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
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

                    <div className="absolute top-3 left-3 flex items-center gap-2">
                        <span className="bg-emerald-600 text-white font-black text-[10px] px-3 py-1 rounded-full uppercase tracking-wider shadow-md">
                            {account.platform || 'Verified Log'}
                        </span>
                    </div>

                    <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 text-white drop-shadow-md">
                        <span className="bg-emerald-600 text-white font-black text-[10px] px-2.5 py-0.5 rounded-full flex items-center gap-1">
                            <Zap size={12} fill="currentColor" /> 1-Min Auto-Delivery
                        </span>
                        <span className="bg-black/60 backdrop-blur-sm text-emerald-400 font-black text-[10px] px-2.5 py-0.5 rounded-full border border-emerald-400/30 flex items-center gap-1">
                            <CheckCircle size={12} /> {account.quality || 99}% Verified
                        </span>
                    </div>
                </div>

                <h3 className="text-base sm:text-xl font-black text-slate-900 dark:text-white leading-snug mb-2">
                    {account.title}
                </h3>

                {/* Price & Stock info */}
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 mb-4 pb-3 border-b border-gray-100 dark:border-slate-800">
                    <span className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(account.price)}
                    </span>
                    <span className="text-xs bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-bold px-3 py-1 rounded-full">
                        {account.stock} Pcs Available
                    </span>
                </div>

                {/* Account Details / Specs */}
                <div className="space-y-3 mb-5">
                    <div className="bg-emerald-50/50 dark:bg-slate-800/60 rounded-2xl p-3.5 sm:p-4 text-xs space-y-2 text-slate-700 dark:text-slate-300 border border-emerald-100/60 dark:border-slate-700">
                        <div className="flex justify-between gap-2 font-extrabold">
                            <span className="text-slate-500 dark:text-slate-400 shrink-0">Category / Type:</span>
                            <span className="text-slate-900 dark:text-white uppercase text-right">{account.type || 'Aged Account'}</span>
                        </div>
                        <div className="flex justify-between gap-2 font-extrabold">
                            <span className="text-slate-500 dark:text-slate-400 shrink-0">Format Structure:</span>
                            <span className="text-slate-900 dark:text-white text-right">Email : Password : Cookies/2FA</span>
                        </div>
                        <div className="flex justify-between gap-2 font-extrabold">
                            <span className="text-slate-500 dark:text-slate-400 shrink-0">Replacement:</span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-black text-right">24h Auto Replacement</span>
                        </div>
                    </div>

                    {account.description && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                            {account.description}
                        </p>
                    )}
                </div>

                {/* Risk-free Guarantee Banner */}
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 mb-5 bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20">
                    <ShieldCheck size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Every log is pre-checked. Invalid credentials replaced within 24h.</span>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="py-3 sm:py-3.5 px-3 sm:px-4 rounded-2xl border border-gray-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-extrabold text-xs hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                    >
                        Close Preview
                    </button>
                    <button
                        type="button"
                        onClick={handleBuyClick}
                        className="py-3 sm:py-3.5 px-3 sm:px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-1.5 sm:gap-2 active:scale-95"
                    >
                        <ShoppingCart size={15} /> Buy Now <ArrowRight size={15} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductPreviewModal;
