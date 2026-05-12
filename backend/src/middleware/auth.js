/**
 * Authentication Middleware
 * Simple API key authentication for super-user access
 */
export const authMiddleware = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];

  if (!apiKey) {
    return res.status(401).json({
      success: false,
      error: { message: 'API key is required' }
    });
  }

  // In production, validate against stored keys in database
  if (apiKey !== process.env.ADMIN_API_KEY) {
    return res.status(403).json({
      success: false,
      error: { message: 'Invalid API key' }
    });
  }

  next();
};

export default authMiddleware;
