import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../services/api';
import ProductCard from '../components/ProductCard';
import ProductPreviewModal from '../components/ProductPreviewModal';
import { Filter, Search, RefreshCw, ShoppingBag, ArrowUpDown } from 'lucide-react';

const PLATFORMS = ['all', 'Instagram', 'Twitter (X)', 'Facebook', 'TikTok', 'Telegram', 'Google', 'Snapchat', 'Discord', 'Proxy', 'Tools'];
const TYPES = ['all', 'Aged', 'Verified', 'High Follower', 'Premium'];

const resolvePlatformParam = (param) => {
    if (!param) return 'all';
    const lower = param.toLowerCase();
    if (lower === 'twitter' || lower === 'x') return 'Twitter (X)';
    const matched = PLATFORMS.find(p => p.toLowerCase() === lower);
    return matched || 'all';
};

const Shop = () => {
    const [searchParams] = useSearchParams();
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [previewAccount, setPreviewAccount] = useState(null);
    const [sortBy, setSortBy] = useState('featured');
    const [inStockOnly, setInStockOnly] = useState(false);
    const [filters, setFilters] = useState(() => ({
        platform: resolvePlatformParam(searchParams.get('platform')),
        type: 'all',
        search: ''
    }));
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const abortRef = useRef(null);

    useEffect(() => {
        const paramPlatform = searchParams.get('platform');
        if (paramPlatform) {
            setFilters(prev => ({ ...prev, platform: resolvePlatformParam(paramPlatform) }));
        }
    }, [searchParams]);

    // Debounce search input to reduce mobile data usage & avoid request spam while typing
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(filters.search);
        }, 300);
        return () => clearTimeout(timer);
    }, [filters.search]);

    const fetchAccounts = useCallback(async () => {
        if (abortRef.current) {
            abortRef.current.abort();
        }
        const controller = new AbortController();
        abortRef.current = controller;

        setLoading(true);
        try {
            const params = {
                platform: filters.platform,
                type: filters.type,
                search: debouncedSearch,
            };
            if (inStockOnly) params.inStock = 'true';
            if (sortBy === 'price_asc' || sortBy === 'price_desc') params.sort = sortBy;

            const { data } = await API.get('/accounts', { params, signal: controller.signal });

            if (sortBy === 'featured') {
                const PLATFORM_ORDER = ['tiktok', 'facebook'];
                const platformRank = (acc) => {
                    const p = acc.platform?.toLowerCase();
                    const idx = PLATFORM_ORDER.indexOf(p);
                    return idx === -1 ? PLATFORM_ORDER.length : idx;
                };

                const tikTokSort = (a, b) => {
                    const aIs10k = a.price === 10000;
                    const bIs10k = b.price === 10000;
                    if (aIs10k && !bIs10k) return -1;
                    if (!aIs10k && bIs10k) return 1;
                    const aIsVerified = a.type?.toLowerCase() === 'verified';
                    const bIsVerified = b.type?.toLowerCase() === 'verified';
                    if (aIsVerified && !bIsVerified) return -1;
                    if (!aIsVerified && bIsVerified) return 1;
                    return a.price - b.price;
                };

                const sorted = [...data].sort((a, b) => {
                    const rankDiff = platformRank(a) - platformRank(b);
                    if (rankDiff !== 0) return rankDiff;
                    if (a.platform?.toLowerCase() === 'tiktok' && b.platform?.toLowerCase() === 'tiktok') {
                        return tikTokSort(a, b);
                    }
                    return 0;
                });
                setAccounts(sorted);
            } else {
                setAccounts(data);
            }
        } catch (error) {
            if (error.name !== 'CanceledError' && error.code !== 'ERR_CANCELED') {
                console.error("Failed to fetch accounts:", error);
            }
        } finally {
            if (abortRef.current === controller) {
                setLoading(false);
            }
        }
    }, [filters.platform, filters.type, debouncedSearch, sortBy, inStockOnly]);

    useEffect(() => {
        fetchAccounts();
        return () => abortRef.current?.abort();
    }, [fetchAccounts]);

    return (
        <div className="bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-900 dark:text-slate-100 transition-colors duration-300 pb-28 md:pb-16">
            {/* Product Quick Preview Modal */}
            {previewAccount && (
                <ProductPreviewModal
                    account={previewAccount}
                    onClose={() => setPreviewAccount(null)}
                />
            )}

            {/* Header Content */}
            <div className="px-3 sm:px-4 pt-5 sm:pt-8 max-w-3xl mx-auto">
                <div className="flex justify-between items-start sm:items-center gap-3 mb-5 sm:mb-6">
                    <div className="min-w-0">
                        <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-widest text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800 inline-block">
                            Verified Logs Marketplace
                        </span>
                        <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight mt-2 mb-1">
                            Marketplace Hub 🛍️
                        </h1>
                        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm font-medium">
                            Explore verified digital assets, aged logs, and automated tools.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={fetchAccounts}
                        aria-label="Refresh Marketplace"
                        className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-2.5 sm:p-3 rounded-2xl shadow-sm text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors active:scale-95 shrink-0"
                    >
                        <RefreshCw size={20} className={loading ? 'animate-spin text-emerald-600 dark:text-emerald-400' : ''} />
                    </button>
                </div>

                {/* Search Bar */}
                <div className="relative mb-3.5 sm:mb-4">
                    <Search className="absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search Facebook, Instagram, Twitter, Aged Accounts..."
                        className="w-full bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl pl-10 sm:pl-12 pr-4 py-3.5 sm:py-4 text-base sm:text-sm font-bold sm:font-extrabold text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 shadow-sm transition-all"
                        value={filters.search}
                        onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    />
                </div>

                {/* Sort & In-Stock Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 mb-4 sm:mb-5">
                    <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 px-3 py-2 rounded-xl shadow-sm">
                        <ArrowUpDown size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="bg-transparent text-xs font-extrabold text-slate-700 dark:text-slate-200 outline-none cursor-pointer"
                        >
                            <option value="featured" className="dark:bg-slate-900">Sort: Featured</option>
                            <option value="price_asc" className="dark:bg-slate-900">Price: Low to High</option>
                            <option value="price_desc" className="dark:bg-slate-900">Price: High to Low</option>
                            <option value="newest" className="dark:bg-slate-900">Newest Added</option>
                        </select>
                    </div>

                    <label className="flex items-center gap-2 cursor-pointer bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 px-3.5 py-2 rounded-xl shadow-sm text-xs font-extrabold text-slate-700 dark:text-slate-200">
                        <input
                            type="checkbox"
                            checked={inStockOnly}
                            onChange={(e) => setInStockOnly(e.target.checked)}
                            className="accent-emerald-600 w-3.5 h-3.5 rounded"
                        />
                        In Stock Only
                    </label>
                </div>

                {/* Filters - Type Slider */}
                <div className="mb-3.5 sm:mb-4">
                    <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar snap-x">
                        {TYPES.map(t => (
                            <button
                                key={t}
                                type="button"
                                onClick={() => setFilters({ ...filters, type: t })}
                                className={`shrink-0 snap-start px-3.5 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-extrabold uppercase transition-all shadow-sm active:scale-95 ${
                                    filters.type === t
                                        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-gray-100 dark:border-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-800'
                                }`}
                            >
                                {t}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Filters - Platform Chips */}
                <div className="mb-6 sm:mb-8 bg-white dark:bg-slate-900 p-3.5 sm:p-4 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center gap-1.5 mb-2.5 sm:mb-3">
                        <Filter size={14} className="text-emerald-600 dark:text-emerald-400" />
                        <span className="text-[11px] font-black uppercase tracking-widest text-slate-900 dark:text-white">Filter Platforms</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        {PLATFORMS.map(p => (
                            <button
                                key={p}
                                type="button"
                                onClick={() => setFilters({ ...filters, platform: p })}
                                className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold transition-colors active:scale-95 ${
                                    filters.platform === p
                                        ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 font-black'
                                        : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border border-gray-100 dark:border-slate-700 hover:bg-emerald-50 dark:hover:bg-slate-700'
                                }`}
                            >
                                {p}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Product Grid */}
                <div>
                    {loading ? (
                        <div className="space-y-3">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="bg-white dark:bg-slate-900 rounded-2xl h-20 animate-pulse border border-gray-100 dark:border-slate-800" />
                            ))}
                        </div>
                    ) : (Array.isArray(accounts) && accounts.length > 0) ? (
                        <div className="space-y-2.5 sm:space-y-3">
                            {accounts.map(account => (
                                <ProductCard
                                    key={account._id}
                                    account={account}
                                    onPreview={(item) => setPreviewAccount(item)}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-14 sm:py-16 bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-6 shadow-sm">
                            <ShoppingBag size={44} className="mx-auto mb-4 text-slate-300 dark:text-slate-700" />
                            <p className="text-slate-900 dark:text-white font-black text-base sm:text-lg mb-1">No Assets Match Filters</p>
                            <p className="text-slate-500 dark:text-slate-400 text-xs mb-4">Try clearing your search query or selecting ALL categories.</p>
                            <button
                                type="button"
                                onClick={() => { setFilters({ platform: 'all', type: 'all', search: '' }); setInStockOnly(false); setSortBy('featured'); }}
                                className="text-white font-extrabold text-xs bg-emerald-600 hover:bg-emerald-700 px-6 py-3 rounded-xl inline-block shadow-md shadow-emerald-600/20 transition-all active:scale-95"
                            >
                                Clear All Filters
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Shop;
