const jwt = require('jsonwebtoken');

// Verify JWT authentication
function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      message: 'Authentication token is required.',
    });
  }

  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({
      message: 'Invalid or expired token.',
    });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.user = {
      id: decoded.sub,
      role: decoded.role,
    };

    next();

  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired token.',
    });
  }
}

// Admin-only authorization
function authorizeAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      message: 'Admin access required.',
    });
  }

  next();
}

module.exports = {
  authenticateToken,
  authorizeAdmin,
};