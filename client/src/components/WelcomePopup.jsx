import { useState, useEffect, useContext } from 'react';
import { useLocation } from 'react-router-dom';
import { SettingsContext } from '../context/SettingsContext';
import { ShieldCheck, Send, X, Star } from 'lucide-react';

const WelcomePopup = () => {
    const [isOpen, setIsOpen] = useState(false);
    const { settings } = useContext(SettingsContext);
    const location = useLocation();

    useEffect(() => {
        // Clear any legacy dismissal flag so the popup shows on every reload
        try {
            sessionStorage.removeItem('welcomePopupDismissed');
        } catch {
            // Ignore storage access errors in restricted browsing modes
        }

        // Skip blocking admin workspace screens
        if (location.pathname.startsWith('/admin')) {
            return;
        }

        const timer = setTimeout(() => setIsOpen(true), 700);
        return () => clearTimeout(timer);
        // Intentionally run once per full page load/reload so it shows after every reload
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const closePopup = () => {
        setIsOpen(false);
    };

    if (!isOpen) return null;

    return (
        <div
            onClick={closePopup}
            className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
            role="dialog"
            aria-modal="true"
            aria-labelledby="telegram-popup-title"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white dark:bg-slate-900 rounded-[24px] max-w-sm w-full p-5 sm:p-6 pb-6 sm:pb-8 relative shadow-2xl overflow-y-auto max-h-[92vh] border border-gray-100 dark:border-slate-800 animate-scale-in"
            >
                {/* Decorative background portion */}
                <div className="absolute top-0 left-0 w-full h-24 sm:h-28 bg-emerald-50/60 dark:bg-slate-800/50 border-b border-gray-100 dark:border-slate-800 pointer-events-none" />

                <button
                    type="button"
                    onClick={closePopup}
                    aria-label="Close Telegram popup"
                    className="absolute top-3.5 right-3.5 p-2 bg-white dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 hover:text-slate-700 rounded-full transition-colors z-20 shadow-sm border border-gray-100 dark:border-slate-700"
                >
                    <X size={18} />
                </button>

                <div className="relative z-10 text-center mt-1 sm:mt-2">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-5 shadow-sm border border-emerald-100 dark:border-slate-700">
                        <ShieldCheck size={30} className="text-emerald-600 dark:text-emerald-400" strokeWidth={2.5} />
                    </div>

                    <h2 id="telegram-popup-title" className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-2">
                        Buy with Confidence!
                    </h2>

                    <p className="text-slate-500 dark:text-slate-400 text-[13px] mb-5 sm:mb-6 leading-relaxed font-medium mx-auto max-w-[280px]">
                        BIGGESTLOGS is your trusted marketplace and hub for verified digital assets.
                        We guarantee safe and instant deliveries.
                    </p>

                    <div className="bg-white dark:bg-slate-800/80 border border-gray-100 dark:border-slate-700 shadow-sm rounded-[16px] p-3.5 sm:p-4 mb-5 sm:mb-6 text-left space-y-2.5 sm:space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="bg-amber-50 dark:bg-amber-950/40 text-amber-500 p-1.5 rounded-lg shrink-0 border border-amber-100 dark:border-amber-900/50">
                                <Star size={16} fill="currentColor" />
                            </div>
                            <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">100% Verified Accounts</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 p-1.5 rounded-lg shrink-0 border border-emerald-100 dark:border-emerald-900/50">
                                <ShieldCheck size={16} />
                            </div>
                            <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">Escrow Protection & Warranty</p>
                        </div>
                    </div>

                    <a
                        href={settings?.telegramLink || "https://t.me/+9FSF2EH8QvplY2Zk"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-md shadow-emerald-600/20 active:scale-95 text-sm sm:text-base"
                        onClick={closePopup}
                    >
                        <Send size={18} fill="currentColor" className="-ml-1 mt-0.5" />
                        Join Telegram Channel
                    </a>

                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-3.5 sm:mt-4 font-bold uppercase tracking-widest leading-relaxed">
                        Join for Bulk Deals &<br />Speedy Complaint Handling
                    </p>
                </div>
            </div>
        </div>
    );
};

export default WelcomePopup;
