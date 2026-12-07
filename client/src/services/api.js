import axios from 'axios';

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL ||
             (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
                ? '/api'
                : 'https://biggestlogs.onrender.com/api'),
    timeout: 30000,
});

API.interceptors.request.use((req) => {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
        req.headers.Authorization = `Bearer ${JSON.parse(userInfo).token}`;
    }
    return req;
});

// Retry idempotent GET requests up to 2 times when Render is waking up or connection drops
API.interceptors.response.use(
    (response) => response,
    async (error) => {
        const config = error.config;
        if (!config || config.method?.toLowerCase() !== 'get') {
            return Promise.reject(error);
        }

        const isRetryable =
            !error.response ||
            error.code === 'ECONNABORTED' ||
            error.code === 'ERR_NETWORK' ||
            error.response.status >= 502;

        config.__retryCount = config.__retryCount || 0;
        if (isRetryable && config.__retryCount < 2) {
            config.__retryCount += 1;
            await new Promise((resolve) => setTimeout(resolve, 2000 * config.__retryCount));
            return API(config);
        }

        return Promise.reject(error);
    }
);

export default API;
