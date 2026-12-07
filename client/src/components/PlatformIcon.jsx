/**
 * Zero-network inline SVG platform badge used for product thumbnails and fallbacks.
 */
const PlatformIcon = ({ platform = '', className = 'w-11 h-11 sm:w-12 sm:h-12', iconSize = 22 }) => {
    const p = (platform || '').toLowerCase();

    if (p.includes('tiktok')) {
        return (
            <div className={`${className} rounded-2xl bg-slate-950 text-white flex items-center justify-center shrink-0 shadow-sm border border-slate-800`}>
                <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.8a8.28 8.28 0 0 0 4.76 1.5V6.85a4.83 4.83 0 0 1-1-.16z" />
                </svg>
            </div>
        );
    }

    if (p.includes('facebook')) {
        return (
            <div className={`${className} rounded-2xl bg-[#1877F2] text-white flex items-center justify-center shrink-0 shadow-sm`}>
                <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                </svg>
            </div>
        );
    }

    if (p.includes('instagram')) {
        return (
            <div className={`${className} rounded-2xl bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600 text-white flex items-center justify-center shrink-0 shadow-sm`}>
                <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
            </div>
        );
    }

    if (p.includes('twitter') || p === 'x' || p.includes('(x)')) {
        return (
            <div className={`${className} rounded-2xl bg-slate-950 text-white flex items-center justify-center shrink-0 shadow-sm border border-slate-800`}>
                <svg width={iconSize - 2} height={iconSize - 2} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
            </div>
        );
    }

    if (p.includes('telegram')) {
        return (
            <div className={`${className} rounded-2xl bg-[#0088cc] text-white flex items-center justify-center shrink-0 shadow-sm`}>
                <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M20.665 3.717l-17.73 6.837c-1.21.486-1.203 1.161-.222 1.462l4.552 1.42 10.532-6.645c.498-.303.953-.14.579.192l-8.533 7.701h-.002l.002.001-.314 4.692c.46 0 .663-.211.921-.46l2.211-2.15 4.599 3.397c.848.467 1.457.227 1.668-.785l3.019-14.228c.309-1.239-.473-1.8-1.282-1.434z" />
                </svg>
            </div>
        );
    }

    if (p.includes('google') || p.includes('gmail')) {
        return (
            <div className={`${className} rounded-2xl bg-white dark:bg-slate-800 text-emerald-600 flex items-center justify-center shrink-0 shadow-sm border border-gray-200 dark:border-slate-700`}>
                <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.7-5.4 3.7-3.3 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.2 14.6 2.3 12 2.3 6.6 2.3 2.3 6.6 2.3 12S6.6 21.7 12 21.7c6.9 0 9.6-4.8 9.6-7.3 0-.5-.1-.9-.1-1.2H12z" />
                </svg>
            </div>
        );
    }

    if (p.includes('snapchat')) {
        return (
            <div className={`${className} rounded-2xl bg-[#FFFC00] text-slate-950 flex items-center justify-center shrink-0 shadow-sm border border-amber-300`}>
                <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2.5c-3.1 0-5.3 2.1-5.3 5.3v1.9c-.4-.1-.9 0-1.2.3-.3.3-.4.8-.1 1.2.3.4.9.6 1.3.7-.1.9-.6 2.1-1.8 2.9-.5.3-.7.8-.4 1.3.3.5 1 .7 1.8.8.4.1.6.4.8.8.2.4.5.8 1.1.8.5 0 1-.2 1.5-.3.6-.1 1.4-.3 2.3-.3s1.7.2 2.3.3c.5.1 1 .3 1.5.3.6 0 .9-.4 1.1-.8.2-.4.4-.7.8-.8.8-.1 1.5-.3 1.8-.8.3-.5.1-1-.4-1.3-1.2-.8-1.7-2-1.8-2.9.4-.1 1-.3 1.3-.7.3-.4.2-.9-.1-1.2-.3-.3-.8-.4-1.2-.3V7.8c0-3.2-2.2-5.3-5.3-5.3z" />
                </svg>
            </div>
        );
    }

    if (p.includes('discord')) {
        return (
            <div className={`${className} rounded-2xl bg-[#5865F2] text-white flex items-center justify-center shrink-0 shadow-sm`}>
                <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                </svg>
            </div>
        );
    }

    // Default / Proxy / Digital Tools
    return (
        <div className={`${className} rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm`}>
            <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
            </svg>
        </div>
    );
};

export default PlatformIcon;
