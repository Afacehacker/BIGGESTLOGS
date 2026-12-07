import axios from 'axios';

const DIRECT_RENDER_API = import.meta.env.VITE_API_URL || 'https://biggestlogs.onrender.com/api';
const isLocalHost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

// Use same-origin /api (proxied by Vercel rewrites in production, Vite proxy in dev)
// to eliminate CORS preflights and avoid ISP-level blocks/resets on *.onrender.com.
const API = axios.create({
    baseURL: '/api',
    timeout: 35000,
});

API.interceptors.request.use((req) => {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
        req.headers.Authorization = `Bearer ${JSON.parse(userInfo).token}`;
    }
    return req;
});

API.interceptors.response.use(
    (response) => response,
    async (error) => {
        const config = error.config;
        if (!config || config.method?.toLowerCase() !== 'get' || config.url === '/ping') {
            return Promise.reject(error);
        }

        const status = error.response?.status;
        const isTransient =
            !error.response ||
            error.code === 'ECONNABORTED' ||
            error.code === 'ERR_NETWORK' ||
            status === 404 ||
            status >= 502;

        if (!isTransient) {
            return Promise.reject(error);
        }

        // First retry once on /api after short backoff
        config.__retryCount = config.__retryCount || 0;
        if (config.__retryCount < 1) {
            config.__retryCount += 1;
            await new Promise((resolve) => setTimeout(resolve, 1500));
            return API(config);
        }

        // Fallback to direct Render URL if /api proxy is unavailable or timed out
        if (!isLocalHost && !config.__triedDirect && DIRECT_RENDER_API !== '/api') {
            config.__triedDirect = true;
            config.baseURL = DIRECT_RENDER_API;
            return API(config);
        }

        return Promise.reject(error);
    }
);

export default API;
