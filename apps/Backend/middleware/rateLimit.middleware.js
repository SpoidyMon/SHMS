
const createRateLimiter = ({ windowMs =60 * 1000, max = 8, 
    message = "Too many requests, please try again later." } = {}) => {

    const hits = new Map();

    return (req, res, next) => {
        const key = `${req.ip || "unknown"}:${req.baseUrl}${req.path}`;
        const now = Date.now();
        const recent = (hits.get(key) || []).filter((ts) => now - ts < windowMs);

        if (recent.length >= max) {
            return res.status(429).json({
                success: false,
                message,
            });
        }

        recent.push(now);
        hits.set(key, recent);
        next();
    };
};

export default createRateLimiter;
