import jwt from "jsonwebtoken";
import User from "../models/User.js";

const formatError = (code, message) => ({ error: { code, message } });

export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json(formatError("AUTH_REQUIRED", "Authorization token missing"));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Re-check account status & live role from DB so deactivating or demoting
    // a user takes effect immediately instead of waiting for the JWT to expire.
    const account = await User.findById(decoded.sub).select("isActive role email").lean();
    if (!account) {
      return res.status(401).json(formatError("INVALID_TOKEN", "Account no longer exists"));
    }
    if (account.isActive === false) {
      return res.status(403).json(
        formatError("ACCOUNT_DEACTIVATED", "This account has been deactivated. Contact an administrator.")
      );
    }
    req.user = {
      userId: decoded.sub,
      role: account.role,
      email: account.email,
    };
    return next();
  } catch (err) {
    return res.status(401).json(formatError("INVALID_TOKEN", "Invalid or expired token"));
  }
}

export default requireAuth;
