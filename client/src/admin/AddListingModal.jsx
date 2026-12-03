import { useState, useEffect } from 'react';
import { X, Trash } from 'lucide-react';
import API from '../services/api';
import { toast } from 'react-hot-toast';

const PLATFORM_OPTIONS = [
    'Instagram',
    'Twitter (X)',
    'Facebook',
    'TikTok',
    'Telegram',
    'Google',
    'Snapchat',
    'Discord',
    'Proxy',
    'Tools'
];

const AddListingModal = ({ isOpen, onClose, onSuccess, listing = null }) => {
    const [formData, setFormData] = useState({
        title: '',
        platform: 'Instagram',
        type: 'Aged',
        description: '',
        price: '',
        stock: '1',
        credentials: '',
        poolText: '',
        usePool: true,
        image: '',
        media: []
    });
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            if (listing) {
                const hasPool = Array.isArray(listing.credentialsPool) && listing.credentialsPool.length > 0;
                setFormData({
                    title: listing.title || '',
                    platform: listing.platform || 'Instagram',
                    type: listing.type || 'Aged',
                    description: listing.description || '',
                    price: listing.price || '',
                    stock: listing.stock ?? '1',
                    credentials: listing.credentials || '',
                    poolText: hasPool ? listing.credentialsPool.join('\n') : '',
                    usePool: hasPool,
                    image: listing.image || '',
                    media: listing.media || []
                });
            } else {
                setFormData({
                    title: '',
                    platform: 'Instagram',
                    type: 'Aged',
                    description: '',
                    price: '',
                    stock: '1',
                    credentials: '',
                    poolText: '',
                    usePool: true,
                    image: '',
                    media: []
                });
            }
        }
    }, [listing, isOpen]);

    if (!isOpen) return null;

    const poolLines = formData.poolText
        .split('\n')
        .map(line => line.trim())
        .filter(Boolean);

    const uploadFileHandler = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        const uploadData = new FormData();
        files.forEach(file => {
            uploadData.append('files', file);
        });

        setUploading(true);

        try {
            const { data } = await API.post('/upload', uploadData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            const newUrls = Array.isArray(data) ? data : [data];
            const updatedMedia = [...(formData.media || []), ...newUrls];

            setFormData({
                ...formData,
                media: updatedMedia,
                image: updatedMedia[0] || ''
            });

            toast.success(`${files.length} file(s) uploaded`);
        } catch (error) {
            toast.error(error.response?.data?.message || 'File upload failed');
        } finally {
            setUploading(false);
        }
    };

    const removeMediaItem = (idxToRemove) => {
        const updatedMedia = (formData.media || []).filter((_, idx) => idx !== idxToRemove);
        setFormData({
            ...formData,
            media: updatedMedia,
            image: updatedMedia[0] || ''
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.usePool && poolLines.length === 0) {
            return toast.error('Please enter at least 1 credential line in the pool');
        }
        if (!formData.usePool && !formData.credentials.trim()) {
            return toast.error('Please enter credentials for this listing');
        }

        setLoading(true);

        const payload = {
            title: formData.title,
            platform: formData.platform,
            type: formData.type,
            description: formData.description,
            price: Number(formData.price),
            stock: formData.usePool ? poolLines.length : Number(formData.stock),
            credentials: formData.usePool ? poolLines[0] : formData.credentials,
            credentialsPool: formData.usePool ? poolLines : [],
            image: formData.image,
            media: formData.media
        };

        try {
            if (listing) {
                await API.put(`/accounts/${listing._id}`, payload);
                toast.success('Listing updated successfully!');
            } else {
                await API.post('/accounts', payload);
                toast.success('Listing added successfully!');
            }
            onSuccess();
            onClose();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save listing');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl relative border border-gray-200 dark:border-slate-800">
                <div className="p-6 border-b border-gray-200 dark:border-slate-800 flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        {listing ? 'Edit Product Listing' : 'Add New Listing'}
                    </h2>
                    <button onClick={onClose} className="p-2 text-gray-500 hover:text-red-500 rounded-full hover:bg-red-500/10 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Title</label>
                            <input
                                required
                                type="text"
                                className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-emerald-500 transition-colors"
                                placeholder="E.g., 2018 Verified Instagram"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Platform</label>
                            <select
                                className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-emerald-500 transition-colors cursor-pointer"
                                value={formData.platform}
                                onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                            >
                                {PLATFORM_OPTIONS.map(p => (
                                    <option key={p} value={p}>{p}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Account Type</label>
                            <select
                                className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-emerald-500 transition-colors cursor-pointer"
                                value={formData.type}
                                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                            >
                                <option value="Aged">Aged</option>
                                <option value="Verified">Verified</option>
                                <option value="High Follower">High Follower</option>
                                <option value="Premium">Premium</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Price (₦)</label>
                            <input
                                required
                                type="number"
                                min="1"
                                className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-emerald-500 transition-colors"
                                placeholder="E.g., 10000"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                                Stock Amount {formData.usePool && <span className="text-emerald-600 text-xs">(Auto from pool)</span>}
                            </label>
                            <input
                                required={!formData.usePool}
                                disabled={formData.usePool}
                                type="number"
                                min="0"
                                className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-emerald-500 transition-colors disabled:opacity-60"
                                value={formData.usePool ? poolLines.length : formData.stock}
                                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Upload Images/Videos</label>
                            <input
                                type="file"
                                id="image-file"
                                accept="image/*,video/*"
                                multiple
                                className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-600 file:text-white cursor-pointer"
                                onChange={uploadFileHandler}
                            />
                            {uploading && <p className="text-xs text-emerald-600 mt-1">Uploading media...</p>}
                        </div>
                    </div>

                    {/* Media Gallery Grid */}
                    {formData.media && formData.media.length > 0 && (
                        <div className="border-t border-gray-100 dark:border-slate-800 pt-4">
                            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                                Product Gallery ({formData.media.length} items)
                            </label>
                            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 p-3 bg-gray-100 dark:bg-slate-800 rounded-2xl">
                                {formData.media.map((url, idx) => {
                                    const isVideo = url.includes('/video/upload/') || url.match(/\.(mp4|mov|avi|webm)$/i);
                                    return (
                                        <div key={idx} className="relative group rounded-xl overflow-hidden aspect-square border border-gray-200 dark:border-slate-700 bg-black flex items-center justify-center">
                                            {isVideo ? (
                                                <video src={url} className="w-full h-full object-cover" muted playsInline />
                                            ) : (
                                                <img src={url} alt="" className="w-full h-full object-cover" />
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => removeMediaItem(idx)}
                                                className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity font-extrabold text-xs rounded-xl gap-1"
                                            >
                                                <Trash size={12} /> Remove
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Credentials Mode Toggle */}
                    <div className="bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-4">
                        <label className="flex items-center justify-between cursor-pointer">
                            <div>
                                <p className="text-sm font-bold text-slate-900 dark:text-white">Unique Credential Per Unit (Recommended)</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Paste 1 account per line. Each buyer receives a unique line and stock decrements automatically.</p>
                            </div>
                            <input
                                type="checkbox"
                                checked={formData.usePool}
                                onChange={(e) => setFormData({ ...formData, usePool: e.target.checked })}
                                className="w-5 h-5 accent-emerald-600 rounded shrink-0 ml-3"
                            />
                        </label>
                    </div>

                    {formData.usePool ? (
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">Credentials Pool (1 Account Per Line)</label>
                                <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">{poolLines.length} units ready</span>
                            </div>
                            <textarea
                                required
                                className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-emerald-500 transition-colors h-32 font-mono text-xs"
                                placeholder={"user1:pass1:email1@mail.com\nuser2:pass2:email2@mail.com"}
                                value={formData.poolText}
                                onChange={(e) => setFormData({ ...formData, poolText: e.target.value })}
                            />
                        </div>
                    ) : (
                        <div>
                            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Shared Credentials (For Buyer Only)</label>
                            <textarea
                                required
                                className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-emerald-500 transition-colors h-24 font-mono text-xs"
                                placeholder="username:password / tool download link (Only visible after purchase)"
                                value={formData.credentials}
                                onChange={(e) => setFormData({ ...formData, credentials: e.target.value })}
                            />
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Public Description</label>
                        <textarea
                            required
                            className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-emerald-500 transition-colors h-24 resize-none"
                            placeholder="What makes this account special?"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                    </div>

                    <div className="pt-4 border-t border-gray-200 dark:border-slate-800 flex justify-end gap-4">
                        <button type="button" onClick={onClose} className="px-6 py-3 rounded-xl font-bold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors">
                            Cancel
                        </button>
                        <button disabled={loading || uploading} type="submit" className="btn-primary py-3 px-8 text-sm">
                            {(loading || uploading) ? 'Please wait...' : (listing ? 'Save Changes' : 'Add to Market')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddListingModal;
