import { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { SettingsContext } from '../context/SettingsContext';
import { useTheme } from '../context/ThemeContext';
import { LogOut, LayoutDashboard, Download, Rocket, Send, Store, Compass, Sun, Moon } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const { settings } = useContext(SettingsContext);
    const { isDarkMode, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <>
            {/* Top Navbar */}
            <nav className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md sticky top-0 z-50 px-3 sm:px-6 py-2.5 sm:py-3 border-b border-gray-100 dark:border-slate-800 shadow-sm flex items-center justify-between gap-2 transition-colors">
                <div className="flex items-center gap-2 min-w-0">
                    <Link to="/" className="text-lg sm:text-2xl font-black tracking-tighter flex items-center gap-1.5 sm:gap-2 group">
                        <div className="bg-gradient-to-tr from-emerald-600 to-teal-400 text-white p-1.5 rounded-xl shadow-md group-hover:scale-105 transition-transform shrink-0">
                            <Rocket size={17} fill="currentColor" />
                        </div>
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-700 to-emerald-500 dark:from-emerald-400 dark:to-teal-300 font-black truncate">
                            BIGGEST<span className="text-slate-900 dark:text-white">LOGS</span>
                        </span>
                    </Link>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
                    {/* Theme Toggle Button */}
                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label="Toggle theme mode"
                        title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                        className="p-2 sm:p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-slate-700 border border-emerald-500/20 transition-all active:scale-95 flex items-center justify-center shrink-0"
                    >
                        {isDarkMode ? <Sun size={17} className="text-amber-400 animate-pulse" /> : <Moon size={17} className="text-emerald-700" />}
                    </button>

                    {user?.isAdmin && (
                        <Link to="/admin" className="flex items-center gap-1 text-[10px] sm:text-[11px] font-black text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 sm:px-3 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors shrink-0">
                            <Rocket size={13} /> <span>ADMIN</span>
                        </Link>
                    )}

                    {/* Wallet Balance Widget */}
                    <Link to="/wallet" className="flex items-center gap-1.5 sm:gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 sm:px-3.5 py-1.5 rounded-full shadow-md shadow-emerald-600/20 transition-all duration-200 active:scale-95 max-w-[125px] sm:max-w-none">
                        <div className="text-emerald-100 p-0.5 shrink-0"><Send size={11} className="rotate-45" fill="currentColor" /></div>
                        <span className="font-extrabold text-[11px] sm:text-xs tracking-tight truncate">₦{(user?.balance || 0).toLocaleString()}</span>
                    </Link>
                </div>
            </nav>

            {/* Desktop Navigation */}
            <div className="hidden md:flex bg-white dark:bg-slate-900 border-b border-gray-100 dark:border-slate-800 py-3 px-6 justify-center gap-8 shadow-sm text-sm transition-colors">
                <Link to="/" className={`font-bold transition-colors ${location.pathname === '/' ? 'text-emerald-600 dark:text-emerald-400 border-b-2 border-emerald-600 dark:border-emerald-400 pb-1' : 'text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400'}`}>Home</Link>
                <Link to="/shop" className={`font-bold transition-colors ${location.pathname === '/shop' ? 'text-emerald-600 dark:text-emerald-400 border-b-2 border-emerald-600 dark:border-emerald-400 pb-1' : 'text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400'}`}>Marketplace</Link>
                <Link to="/dashboard" className={`font-bold transition-colors ${location.pathname === '/dashboard' ? 'text-emerald-600 dark:text-emerald-400 border-b-2 border-emerald-600 dark:border-emerald-400 pb-1' : 'text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400'}`}>Orders</Link>
                <a href={settings?.telegramLink || "https://t.me/+9FSF2EH8QvplY2Zk"} target="_blank" rel="noopener noreferrer" className="font-bold text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Contact Support</a>
                {user ? (
                    <button type="button" onClick={handleLogout} className="font-bold text-red-500 hover:text-red-700 transition-colors">Log Out</button>
                ) : (
                    <Link to="/login" className="font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 transition-colors">Login</Link>
                )}
            </div>

            {/* Bottom Navigation for Mobile */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-gray-200/80 dark:border-slate-800 pb-safe shadow-lg transition-colors">
                <div className="flex justify-around items-center px-1 py-1.5">
                    <Link to="/" className={`flex-1 min-w-0 flex flex-col items-center gap-0.5 py-1 transition-all ${location.pathname === '/' ? 'text-emerald-600 dark:text-emerald-400 font-extrabold' : 'text-slate-400 dark:text-slate-500 font-medium hover:text-slate-600'}`}>
                        <Compass size={20} strokeWidth={location.pathname === '/' ? 2.5 : 2} />
                        <span className="text-[10px] whitespace-nowrap">Home</span>
                    </Link>

                    <Link to="/shop" className={`flex-1 min-w-0 flex flex-col items-center gap-0.5 py-1 transition-all ${location.pathname === '/shop' ? 'text-emerald-600 dark:text-emerald-400 font-extrabold' : 'text-slate-400 dark:text-slate-500 font-medium hover:text-slate-600'}`}>
                        <Store size={20} strokeWidth={location.pathname === '/shop' ? 2.5 : 2} />
                        <span className="text-[10px] whitespace-nowrap">Shop</span>
                    </Link>

                    <Link to="/wallet" className={`flex-1 min-w-0 flex flex-col items-center gap-0.5 py-1 transition-all ${location.pathname === '/wallet' ? 'text-emerald-600 dark:text-emerald-400 font-extrabold' : 'text-slate-400 dark:text-slate-500 font-medium hover:text-slate-600'}`}>
                        <Download strokeWidth={location.pathname === '/wallet' ? 2.5 : 2} size={20} className="rotate-180" />
                        <span className="text-[10px] whitespace-nowrap">Wallet</span>
                    </Link>

                    <Link to="/dashboard" className={`flex-1 min-w-0 flex flex-col items-center gap-0.5 py-1 transition-all ${location.pathname === '/dashboard' ? 'text-emerald-600 dark:text-emerald-400 font-extrabold' : 'text-slate-400 dark:text-slate-500 font-medium hover:text-slate-600'}`}>
                        <LayoutDashboard strokeWidth={location.pathname === '/dashboard' ? 2.5 : 2} size={20} />
                        <span className="text-[10px] whitespace-nowrap">Orders</span>
                    </Link>

                    {user?.isAdmin && (
                        <Link to="/admin" className={`flex-1 min-w-0 flex flex-col items-center gap-0.5 py-1 transition-all ${location.pathname.startsWith('/admin') ? 'text-emerald-600 dark:text-emerald-400 font-extrabold' : 'text-slate-400 dark:text-slate-500 font-medium hover:text-slate-600'}`}>
                            <Rocket strokeWidth={location.pathname.startsWith('/admin') ? 2.5 : 2} size={20} />
                            <span className="text-[10px] whitespace-nowrap">Admin</span>
                        </Link>
                    )}

                    {user ? (
                        <button type="button" onClick={handleLogout} className="flex-1 min-w-0 flex flex-col items-center gap-0.5 py-1 text-slate-400 dark:text-slate-500 font-medium hover:text-red-500 transition-colors">
                            <LogOut strokeWidth={2} size={20} className="rotate-180" />
                            <span className="text-[10px] whitespace-nowrap">Log Out</span>
                        </button>
                    ) : (
                        <Link to="/login" className="flex-1 min-w-0 flex flex-col items-center gap-0.5 py-1 text-emerald-600 dark:text-emerald-400 font-bold">
                            <LogOut strokeWidth={2} size={20} className="rotate-180" />
                            <span className="text-[10px] whitespace-nowrap">Log In</span>
                        </Link>
                    )}
                </div>
            </div>
        </>
    );
};

export default Navbar;
