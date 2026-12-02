/**
 * Shared security helpers used across auth, organizer, and admin controllers.
 */

export const PASSWORD_POLICY_MESSAGE =
  "Password must be at least 8 characters and include both letters and numbers.";

/** Minimum 8 chars, at least one letter and one digit. */
export const isStrongPassword = (pwd) =>
  typeof pwd === "string" && pwd.length >= 8 && /[A-Za-z]/.test(pwd) && /\d/.test(pwd);

/**
 * Only allow relative app asset/upload paths or https:// URLs for event cover images.
 * Blocks javascript:, data:, file:, and insecure external http:// links.
 */
export const isSafeImageUrl = (url) => {
  if (!url) return true;
  const trimmed = String(url).trim();
  if (!trimmed) return true;
  if (/^\/(images|uploads)\/[a-zA-Z0-9._/-]+$/.test(trimmed) && !trimmed.includes("..")) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
};

/**
 * Recursively removes MongoDB operator keys (starting with `$` or containing `.`)
 * from plain objects to prevent NoSQL injection payloads like `{ email: { $ne: "" } }`.
 */
export const sanitizeValue = (val) => {
  if (Array.isArray(val)) return val.map(sanitizeValue);
  if (val && typeof val === "object" && Object.getPrototypeOf(val) === Object.prototype) {
    const clean = {};
    for (const [k, v] of Object.entries(val)) {
      if (k.startsWith("$") || k.includes(".")) continue;
      clean[k] = sanitizeValue(v);
    }
    return clean;
  }
  return val;
};

/** Express middleware that strips NoSQL operator keys from req.body and req.query. */
export const sanitizeRequest = (req, _res, next) => {
  if (req.body && typeof req.body === "object") req.body = sanitizeValue(req.body);
  if (req.query && typeof req.query === "object") req.query = sanitizeValue(req.query);
  return next();
};

export const MAX_PLANS_PER_EVENT = 10;
export const MAX_PLAN_PRICE = 10000;

/**
 * Validates an event before it can be published live (`status === "registration-open"`).
 * Drafts can remain incomplete while being edited; live events must be complete,
 * have safe URLs, sane pricing, and (when newly published) not be in the past.
 */
export const validatePublishableEvent = (event, { checkFutureStart = false } = {}) => {
  const title = String(event.title || "").trim();
  const description = String(event.description || "").trim();
  const location = String(event.location || "").trim();

  if (title.length < 5 || title.length > 140) {
    return "Published events need a clear title between 5 and 140 characters.";
  }
  if (description.length < 20) {
    return "Add a description (at least 20 characters) before publishing this event.";
  }
  if (location.length < 3) {
    return "Add a venue or location (e.g. 'Online' or hall name) before publishing this event.";
  }
  if (!isSafeImageUrl(event.coverImageUrl)) {
    return "Cover image URL must be a safe https:// link or an uploaded image path.";
  }
  if (checkFutureStart && event.endDateTime && new Date(event.endDateTime).getTime() <= Date.now()) {
    return "Cannot publish an event whose end time is already in the past.";
  }
  if (event.isPremium) {
    const plans = event.plans || [];
    if (plans.length === 0) return "Premium events require at least one ticket plan.";
    if (plans.length > MAX_PLANS_PER_EVENT) {
      return `An event can have at most ${MAX_PLANS_PER_EVENT} ticket plans.`;
    }
    const seen = new Set();
    for (const p of plans) {
      const name = String(p?.name || "").trim().toLowerCase();
      const price = Number(p?.price);
      if (seen.has(name)) return `Duplicate plan name "${p.name}" is not allowed.`;
      seen.add(name);
      if (!Number.isFinite(price) || price < 0 || price > MAX_PLAN_PRICE) {
        return `Plan "${p.name}" price must be between 0 and ${MAX_PLAN_PRICE}.`;
      }
    }
  }
  return null;
};
