import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { LogIn, Mail, Lock, ArrowRight, KeyRound, X } from 'lucide-react';
import API from '../services/api';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    // Forgot password modal state
    const [showResetModal, setShowResetModal] = useState(false);
    const [resetStep, setResetStep] = useState(1);
    const [resetEmail, setResetEmail] = useState('');
    const [resetCode, setResetCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [resetLoading, setResetLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await login(email, password);
            toast.success('Login Successful!');
            navigate('/dashboard');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Login failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handleRequestReset = async (e) => {
        e.preventDefault();
        setResetLoading(true);
        try {
            const { data } = await API.post('/users/forgot-password', { email: resetEmail });
            toast.success(data.message || 'Reset code sent');
            setResetStep(2);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to send reset code');
        } finally {
            setResetLoading(false);
        }
    };

    const handleConfirmReset = async (e) => {
        e.preventDefault();
        setResetLoading(true);
        try {
            const { data } = await API.post('/users/reset-password', {
                email: resetEmail,
                code: resetCode,
                newPassword
            });
            toast.success(data.message || 'Password reset successful!');
            setShowResetModal(false);
            setResetStep(1);
            setEmail(resetEmail);
            setResetCode('');
            setNewPassword('');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Password reset failed');
        } finally {
            setResetLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center px-4 sm:px-6 py-12 pb-24 md:pb-12 transition-colors duration-300">
            <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[24px] p-6 sm:p-8 shadow-xl border border-slate-100 dark:border-slate-800">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-950/50 rounded-[18px] flex items-center justify-center mx-auto mb-4 border border-emerald-100 dark:border-emerald-900/50 shadow-sm">
                        <LogIn className="text-emerald-600 dark:text-emerald-400" size={32} />
                    </div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-2">Welcome Back</h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Access your digital vault and orders.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-widest text-slate-700 dark:text-slate-300 mb-2">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
                            <input
                                type="email"
                                className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-[14px] pl-12 pr-4 py-3.5 text-base sm:text-sm text-slate-900 dark:text-white font-medium focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all placeholder:text-slate-400"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="yours@email.com"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="block text-xs font-bold uppercase tracking-widest text-slate-700 dark:text-slate-300">Password</label>
                            <button
                                type="button"
                                onClick={() => { setResetEmail(email); setShowResetModal(true); }}
                                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                            >
                                Forgot password?
                            </button>
                        </div>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
                            <input
                                type="password"
                                className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-[14px] pl-12 pr-4 py-3.5 text-base sm:text-sm text-slate-900 dark:text-white font-medium focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all placeholder:text-slate-400"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    <button disabled={submitting} type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold py-4 rounded-[14px] shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 mt-2 active:scale-[0.99]">
                        {submitting ? 'LOGGING IN...' : <>LOGIN TO PORTAL <ArrowRight size={18} /></>}
                    </button>
                </form>

                <p className="text-center mt-8 text-slate-500 dark:text-slate-400 font-medium text-sm">
                    Don't have an account? <Link to="/register" className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline">Register now</Link>
                </p>
            </div>

            {showResetModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-100 dark:border-slate-800 relative">
                        <button
                            onClick={() => { setShowResetModal(false); setResetStep(1); }}
                            className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                            <X size={18} />
                        </button>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                                <KeyRound size={22} />
                            </div>
                            <div>
                                <h3 className="font-black text-lg text-slate-900 dark:text-white">Reset Password</h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    {resetStep === 1 ? 'Enter your email to receive a 6-digit code.' : 'Enter the 6-digit code and your new password.'}
                                </p>
                            </div>
                        </div>

                        {resetStep === 1 ? (
                            <form onSubmit={handleRequestReset} className="space-y-4">
                                <input
                                    type="email"
                                    required
                                    value={resetEmail}
                                    onChange={(e) => setResetEmail(e.target.value)}
                                    placeholder="yours@email.com"
                                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                                />
                                <button disabled={resetLoading} type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-sm disabled:opacity-60">
                                    {resetLoading ? 'Sending...' : 'Send Reset Code'}
                                </button>
                            </form>
                        ) : (
                            <form onSubmit={handleConfirmReset} className="space-y-4">
                                <input
                                    type="text"
                                    required
                                    value={resetCode}
                                    onChange={(e) => setResetCode(e.target.value)}
                                    placeholder="6-digit code"
                                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white font-mono tracking-widest outline-none focus:border-emerald-500"
                                />
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="New password (min 6 chars)"
                                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                                />
                                <div className="flex gap-2">
                                    <button type="button" onClick={() => setResetStep(1)} className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300">
                                        Back
                                    </button>
                                    <button disabled={resetLoading} type="submit" className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-sm disabled:opacity-60">
                                        {resetLoading ? 'Updating...' : 'Reset Password'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Login;
