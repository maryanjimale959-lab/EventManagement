import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User, { toUserDTO } from "../models/User.js";
import { signAccessToken, signRefreshToken } from "../utils/token.js";
import { logActivity } from "../utils/activityLog.js";
import { isStrongPassword, PASSWORD_POLICY_MESSAGE } from "../utils/security.js";

const formatError = (code, message) => ({ error: { code, message } });

const isValidEmail = (email) => /\S+@\S+\.\S+/.test(email);
const MAX_FAILED_LOGINS = 5;
const LOCK_MINUTES = 15;
const MAX_SESSIONS = 10;

const appendSession = (user, refreshToken) => {
  user.refreshTokens.push(refreshToken);
  if (user.refreshTokens.length > MAX_SESSIONS) {
    user.refreshTokens = user.refreshTokens.slice(-MAX_SESSIONS);
  }
};

export const register = async (req, res, next) => {
  try {
    const { fullName, email, password } = req.body || {};
    if (!fullName || !email || !password) {
      return res.status(400).json(formatError("VALIDATION_ERROR", "fullName, email, and password are required"));
    }
    if (!isValidEmail(email)) {
      return res.status(400).json(formatError("VALIDATION_ERROR", "Invalid email format"));
    }
    if (!isStrongPassword(password)) {
      return res.status(400).json(formatError("VALIDATION_ERROR", PASSWORD_POLICY_MESSAGE));
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json(formatError("EMAIL_EXISTS", "Email is already registered"));
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      fullName,
      email: email.toLowerCase(),
      passwordHash,
      role: "attendee",
      refreshTokens: [],
    });

    return res.status(201).json({ user: toUserDTO(user.toObject()) });
  } catch (err) {
    return next(err);
  }
};

/**
 * Each sign-in door only opens for its own roles. An admin cannot sign in on
 * the public form even with correct credentials, and vice versa, so the realms
 * stay genuinely separate rather than merely hidden in the UI.
 *
 * Also enforces per-account lockout after 5 consecutive failed attempts (15m).
 */
const loginForRoles = (allowedRoles) => async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password || typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json(formatError("VALIDATION_ERROR", "email and password are required"));
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json(formatError("INVALID_CREDENTIALS", "Invalid email or password"));
    }

    // Check active account lockout before checking password.
    if (user.lockUntil && new Date(user.lockUntil).getTime() > Date.now()) {
      const minutesLeft = Math.max(1, Math.ceil((new Date(user.lockUntil).getTime() - Date.now()) / 60000));
      return res.status(423).json(
        formatError(
          "ACCOUNT_LOCKED",
          `Too many failed sign-in attempts. This account is temporarily locked for ${minutesLeft} minute${minutesLeft === 1 ? "" : "s"}.`
        )
      );
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
      if (user.failedLoginAttempts >= MAX_FAILED_LOGINS) {
        user.lockUntil = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
        user.failedLoginAttempts = 0;
        await user.save();
        await logActivity({
          actor: { userId: user._id, role: user.role, email: user.email },
          action: "auth.account_locked",
          summary: `Locked ${user.role} account ${user.email} for ${LOCK_MINUTES} minutes after ${MAX_FAILED_LOGINS} failed logins`,
          targetType: "user",
          targetId: user._id,
          targetLabel: user.fullName,
        });
        return res.status(423).json(
          formatError(
            "ACCOUNT_LOCKED",
            `Too many failed sign-in attempts. This account is temporarily locked for ${LOCK_MINUTES} minutes.`
          )
        );
      }
      await user.save();
      return res.status(401).json(formatError("INVALID_CREDENTIALS", "Invalid email or password"));
    }

    // Same wording as a bad password, so this form never reveals that an
    // address exists under a different role.
    if (!allowedRoles.includes(user.role)) {
      return res.status(401).json(formatError("INVALID_CREDENTIALS", "Invalid email or password"));
    }

    if (user.isActive === false) {
      return res.status(403).json(
        formatError("ACCOUNT_DEACTIVATED", "This account has been deactivated. Contact an administrator.")
      );
    }

    user.failedLoginAttempts = 0;
    user.lockUntil = null;
    user.lastLoginAt = new Date();

    const accessToken = signAccessToken({ userId: user._id, role: user.role, email: user.email });
    const refreshToken = signRefreshToken({ userId: user._id, role: user.role, email: user.email });

    appendSession(user, refreshToken);
    await user.save();

    if (user.role === "admin" || user.role === "organizer") {
      await logActivity({
        actor: { userId: user._id, role: user.role, email: user.email },
        action: "auth.login",
        summary: `${user.role === "admin" ? "Admin" : "Organizer"} signed in (${user.email})`,
        targetType: "user",
        targetId: user._id,
        targetLabel: user.fullName,
      });
    }

    return res.json({
      user: toUserDTO(user.toObject()),
      accessToken,
      refreshToken,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * Bootstraps the very first admin account. Once one admin exists, every
 * further admin must be created from inside the admin dashboard by an
 * existing admin - this route then refuses, so it cannot be used to mint
 * arbitrary admins later.
 */
export const adminExists = async (req, res, next) => {
  try {
    const exists = (await User.countDocuments({ role: "admin" })) > 0;
    return res.json({ exists });
  } catch (err) {
    return next(err);
  }
};

export const adminSignup = async (req, res, next) => {
  try {
    if ((await User.countDocuments({ role: "admin" })) > 0) {
      return res.status(403).json(
        formatError("ADMIN_EXISTS", "An administrator account already exists. Ask an existing admin to create your account.")
      );
    }

    const { fullName, password } = req.body || {};
    const email = String(req.body?.email || "").toLowerCase().trim();
    if (!fullName || !email || !password) {
      return res.status(400).json(formatError("VALIDATION_ERROR", "fullName, email, and password are required"));
    }
    if (!isValidEmail(email)) {
      return res.status(400).json(formatError("VALIDATION_ERROR", "Invalid email format"));
    }
    if (!isStrongPassword(password)) {
      return res.status(400).json(formatError("VALIDATION_ERROR", PASSWORD_POLICY_MESSAGE));
    }
    if (await User.findOne({ email })) {
      return res.status(409).json(formatError("EMAIL_EXISTS", "Email is already registered"));
    }

    const user = await User.create({
      fullName,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      role: "admin",
      isActive: true,
      refreshTokens: [],
    });

    const accessToken = signAccessToken({ userId: user._id, role: user.role, email: user.email });
    const refreshToken = signRefreshToken({ userId: user._id, role: user.role, email: user.email });
    user.refreshTokens.push(refreshToken);
    user.lastLoginAt = new Date();
    await user.save();

    return res.status(201).json({ user: toUserDTO(user.toObject()), accessToken, refreshToken });
  } catch (err) {
    return next(err);
  }
};

export const login = loginForRoles(["attendee"]);
export const adminLogin = loginForRoles(["admin"]);
export const photographerLogin = loginForRoles(["photographer"]);
export const organizerLogin = loginForRoles(["organizer", "admin"]);

export const organizerSignup = async (req, res, next) => {
  try {
    const fullName = String(req.body?.fullName || "").trim();
    const organization = String(req.body?.organization || "").trim();
    const phone = String(req.body?.phone || "").trim();
    const location = String(req.body?.location || "").trim();
    const password = String(req.body?.password || "");
    const email = String(req.body?.email || "").toLowerCase().trim();

    if (!fullName || fullName.length < 2) {
      return res.status(400).json(formatError("VALIDATION_ERROR", "Full name is required (at least 2 characters)"));
    }
    if (!organization || organization.length < 2) {
      return res.status(400).json(formatError("VALIDATION_ERROR", "Organization or brand name is required"));
    }
    if (!email || !isValidEmail(email)) {
      return res.status(400).json(formatError("VALIDATION_ERROR", "A valid work email is required"));
    }
    if (phone && !/^[+\d][\d\s()-]{6,19}$/.test(phone)) {
      return res.status(400).json(formatError("VALIDATION_ERROR", "Phone number looks invalid"));
    }
    // Organizer accounts manage attendees and door check-in, so enforce a stronger password.
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      return res.status(400).json(
        formatError("VALIDATION_ERROR", "Password must be at least 8 characters and include both letters and numbers")
      );
    }
    if (await User.findOne({ email })) {
      return res.status(409).json(formatError("EMAIL_EXISTS", "Email is already registered"));
    }

    const user = await User.create({
      fullName,
      email,
      organization,
      phone,
      location,
      passwordHash: await bcrypt.hash(password, 10),
      role: "organizer",
      isActive: true,
      refreshTokens: [],
    });

    const accessToken = signAccessToken({ userId: user._id, role: user.role, email: user.email });
    const refreshToken = signRefreshToken({ userId: user._id, role: user.role, email: user.email });
    user.refreshTokens.push(refreshToken);
    user.lastLoginAt = new Date();
    await user.save();

    await logActivity({
      actor: { userId: user._id, role: user.role, email: user.email },
      action: "organizer.registered",
      summary: `New organizer account created: ${fullName} (${organization})`,
      targetType: "user",
      targetId: user._id,
      targetLabel: fullName,
    });

    return res.status(201).json({ user: toUserDTO(user.toObject()), accessToken, refreshToken });
  } catch (err) {
    return next(err);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body || {};
    if (!refreshToken) {
      return res.status(400).json(formatError("VALIDATION_ERROR", "refreshToken is required"));
    }

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
      return res.status(401).json(formatError("INVALID_REFRESH", "Invalid or expired refresh token"));
    }

    const user = await User.findOne({ _id: decoded.sub, refreshTokens: refreshToken });
    if (!user) {
      return res.status(401).json(formatError("INVALID_REFRESH", "Refresh token not recognized"));
    }
    // Deactivating an account must end its existing sessions too.
    if (user.isActive === false) {
      user.refreshTokens = [];
      await user.save();
      return res.status(403).json(
        formatError("ACCOUNT_DEACTIVATED", "This account has been deactivated. Contact an administrator.")
      );
    }

    user.refreshTokens = user.refreshTokens.filter((t) => t !== refreshToken);

    const newRefreshToken = signRefreshToken({ userId: user._id, role: user.role, email: user.email });
    const accessToken = signAccessToken({ userId: user._id, role: user.role, email: user.email });

    user.refreshTokens.push(newRefreshToken);
    await user.save();

    return res.json({ accessToken, refreshToken: newRefreshToken });
  } catch (err) {
    return next(err);
  }
};

export const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body || {};
    if (!refreshToken) {
      return res.status(400).json(formatError("VALIDATION_ERROR", "refreshToken is required"));
    }

    const user = await User.findOne({ refreshTokens: refreshToken });
    if (user) {
      user.refreshTokens = user.refreshTokens.filter((t) => t !== refreshToken);
      await user.save();
    }

    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
};

export default {
  register,
  login,
  refresh,
  logout,
};
