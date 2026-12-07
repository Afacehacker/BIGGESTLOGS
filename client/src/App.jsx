import { useEffect, lazy, Suspense, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import API from './services/api';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ChatProvider } from './context/ChatContext';
import { SettingsProvider } from './context/SettingsContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WelcomePopup from './components/WelcomePopup';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

// Eager load landing page for fastest first paint; lazy-load secondary routes
import Home from './pages/Home';
const Shop = lazy(() => import('./pages/Shop'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Wallet = lazy(() => import('./pages/Wallet'));
const AdminDashboard = lazy(() => import('./admin/AdminDashboard'));
const ChatWidget = lazy(() => import('./components/ChatWidget'));

const PageLoader = () => (
    <div className="py-24 text-center text-sm font-extrabold text-emerald-600 dark:text-emerald-400 animate-pulse">
        Loading...
    </div>
);

const AuthenticatedChatWidget = () => {
    const { user } = useContext(AuthContext);
    if (!user || user.isAdmin) return null;
    return (
        <Suspense fallback={null}>
            <ChatWidget />
        </Suspense>
    );
};

function App() {
    // Keep Render Backend Awake while the tab is open
    useEffect(() => {
        const pingServer = () => {
            API.get('/ping').catch(() => {});
        };
        pingServer();

        const interval = setInterval(pingServer, 600000);
        return () => clearInterval(interval);
    }, []);

    return (
        <Router>
            <ThemeProvider>
                <AuthProvider>
                    <SettingsProvider>
                        <ChatProvider>
                            <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
                                <Toaster
                                    position="top-right"
                                    toastOptions={{
                                        style: {
                                            background: '#064e3b',
                                            color: '#fff',
                                            border: '1px solid rgba(16,185,129,0.2)',
                                            backdropFilter: 'blur(10px)',
                                        },
                                    }}
                                />
                                <WelcomePopup />
                                <Navbar />
                                <main className="flex-grow relative pb-20 md:pb-0">
                                    <Suspense fallback={<PageLoader />}>
                                        <Routes>
                                            <Route path="/" element={<Home />} />
                                            <Route path="/shop" element={<Shop />} />
                                            <Route path="/shop/:id" element={<ProductDetail />} />
                                            <Route path="/login" element={<Login />} />
                                            <Route path="/register" element={<Register />} />
                                            <Route path="/dashboard" element={
                                                <ProtectedRoute>
                                                    <Dashboard />
                                                </ProtectedRoute>
                                            } />
                                            <Route path="/wallet" element={
                                                <ProtectedRoute>
                                                    <Wallet />
                                                </ProtectedRoute>
                                            } />
                                            <Route path="/admin/*" element={
                                                <AdminRoute>
                                                    <AdminDashboard />
                                                </AdminRoute>
                                            } />
                                        </Routes>
                                    </Suspense>
                                    <AuthenticatedChatWidget />
                                </main>
                                <Footer />
                            </div>
                        </ChatProvider>
                    </SettingsProvider>
                </AuthProvider>
            </ThemeProvider>
        </Router>
    );
}

export default App;
