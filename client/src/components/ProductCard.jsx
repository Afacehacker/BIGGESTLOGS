import { useState } from 'react';
import { ShoppingBag, Eye, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PlatformIcon from './PlatformIcon';
import { optimizeImageUrl, isVideoUrl } from '../utils/media';

const formatCurrency = (val) =>
    new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        minimumFractionDigits: 2,
    }).format(val || 0).replace('NGN', '₦');

const ProductCard = ({ account, onPreview }) => {
    const navigate = useNavigate();
    const [imgFailed, setImgFailed] = useState(false);

    const rawMediaUrl = account.image || (account.media && account.media.length > 0 ? account.media[0] : null);
    const optimizedThumb = rawMediaUrl && !isVideoUrl(rawMediaUrl) ? optimizeImageUrl(rawMediaUrl, 96, 96) : '';
    const showUploadedImage = Boolean(optimizedThumb) && !imgFailed;

    const isAvailable = (account.stock || 0) > 0;

    return (
        <div
            className="product-card-opt bg-white dark:bg-slate-900 rounded-2xl sm:rounded-[1.5rem] p-3 sm:p-4 flex gap-2.5 sm:gap-3.5 items-center shadow-sm border border-gray-100 dark:border-slate-800 hover:border-emerald-500/40 hover:shadow-xl hover:shadow-emerald-500/10 transition-all duration-300 w-full mb-2.5 sm:mb-3 group relative overflow-hidden"
        >
            {/* Left Picture Icon Frame */}
            <div
                onClick={() => navigate(`/shop/${account._id}`)}
                className="shrink-0 flex items-center justify-center transform group-hover:scale-105 transition-transform cursor-pointer relative"
            >
                {showUploadedImage ? (
                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-emerald-50 dark:bg-slate-800 border border-emerald-100 dark:border-slate-700 overflow-hidden shrink-0 shadow-sm">
                        <img
                            src={optimizedThumb}
                            alt={account.title || 'Product'}
                            loading="lazy"
                            decoding="async"
                            width={48}
                            height={48}
                            className="w-full h-full object-cover"
                            onError={() => setImgFailed(true)}
                        />
                    </div>
                ) : (
                    <PlatformIcon platform={account.platform || account.type} />
                )}

                {account.quality && (
                    <div className="absolute -bottom-1 -right-1 bg-emerald-600 text-white p-0.5 rounded-full border-2 border-white dark:border-slate-900 shadow-sm" title={`Quality: ${account.quality}%`}>
                        <CheckCircle2 size={11} strokeWidth={3} />
                    </div>
                )}
            </div>

            {/* Middle Content */}
            <div
                onClick={() => navigate(`/shop/${account._id}`)}
                className="flex-grow flex flex-col justify-center min-w-0 pr-1 cursor-pointer"
            >
                <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-slate-900 dark:text-white font-extrabold text-[13px] sm:text-[15px] leading-snug line-clamp-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {account.title}
                    </h3>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 mt-auto flex-wrap">
                    <span className="bg-emerald-600 text-white text-[11px] sm:text-xs font-extrabold px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-[8px] tracking-wide whitespace-nowrap shadow-sm">
                        {formatCurrency(account.price)}
                    </span>
                    <span className="text-gray-300 dark:text-slate-700 font-bold hidden sm:inline">|</span>
                    <span className={`text-[10px] sm:text-xs font-extrabold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-[8px] tracking-wide whitespace-nowrap ${
                        isAvailable
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400 border border-red-100 dark:border-red-900'
                    }`}>
                        {isAvailable ? `${account.stock} Available` : 'Sold Out'}
                    </span>
                </div>
            </div>

            {/* Right Actions */}
            <div className="shrink-0 flex items-center gap-1.5 sm:gap-2 pl-0.5 sm:pl-1">
                {onPreview && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onPreview(account);
                        }}
                        title="Quick Preview"
                        aria-label="Quick Preview"
                        className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-slate-700 flex items-center justify-center transition-colors border border-emerald-100 dark:border-slate-700 active:scale-95"
                    >
                        <Eye size={17} />
                    </button>
                )}

                <button
                    type="button"
                    onClick={() => navigate(`/shop/${account._id}`)}
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-md shadow-emerald-600/20 group-hover:scale-105 transition-transform active:scale-95"
                    title="Buy Now"
                    aria-label="Buy Now"
                >
                    <ShoppingBag size={18} strokeWidth={2.5} />
                </button>
            </div>
        </div>
    );
};

export default ProductCard;
