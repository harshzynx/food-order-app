// Admin authentication middleware
exports.adminAuth = (req, res, next) => {
  try {
    // Check if user object exists (should be set by protect middleware)
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Check if user has admin role
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    next();
  } catch (error) {
    res.status(401).json({ message: 'Authorization failed' });
  }
};
