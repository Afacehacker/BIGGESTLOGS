/**
 * Checks whether a media URL points to a video asset.
 */
export const isVideoUrl = (url = '') => {
    if (!url || typeof url !== 'string') return false;
    return url.includes('/video/upload/') || /\.(mp4|mov|avi|webm)(\?.*)?$/i.test(url);
};

/**
 * Rewrites Cloudinary image URLs to request lightweight resized WebP/AVIF assets,
 * drastically reducing mobile data consumption. Non-Cloudinary URLs are returned as-is.
 */
export const optimizeImageUrl = (url = '', width = 120, height = null) => {
    if (!url || typeof url !== 'string') return '';
    if (isVideoUrl(url)) return '';

    const cloudinaryMarker = '/image/upload/';
    const idx = url.indexOf(cloudinaryMarker);
    if (idx === -1) return url;

    const prefix = url.slice(0, idx + cloudinaryMarker.length);
    const rest = url.slice(idx + cloudinaryMarker.length);

    // Avoid duplicating transforms if already transformed
    if (/^(f_|q_|w_|c_)/.test(rest)) return url;

    const transforms = height
        ? `f_auto,q_auto:eco,w_${width},h_${height},c_fill`
        : `f_auto,q_auto:eco,w_${width},c_limit`;

    return `${prefix}${transforms}/${rest}`;
};
