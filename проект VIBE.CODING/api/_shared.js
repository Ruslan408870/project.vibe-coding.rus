const { createHash } = require("node:crypto");

const requestLimits = new Map();
const verificationAttempts = new Map();
const E164_PATTERN = /^\+[1-9]\d{7,14}$/;

function respond(response, status, payload) {
  response.status(status).json(payload);
}

function methodIsPost(request, response) {
  if (request.method === "POST") return true;
  response.setHeader("Allow", "POST");
  respond(response, 405, { ok: false, code: "METHOD_NOT_ALLOWED", message: "Поддерживается только POST." });
  return false;
}

function parseJsonBody(request) {
  if (request.body && typeof request.body === "object") return request.body;
  if (typeof request.body !== "string" || request.body.length > 2048) return null;
  try {
    return JSON.parse(request.body);
  } catch (error) {
    return null;
  }
}

function validE164(phone) {
  return typeof phone === "string" && E164_PATTERN.test(phone);
}

function hashKey(value) {
  return createHash("sha256").update(String(value)).digest("hex");
}

function getClientIp(request) {
  const forwarded = request.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) return forwarded.split(",")[0].trim();
  return request.socket && request.socket.remoteAddress ? request.socket.remoteAddress : "unknown";
}

function removeExpiredEntries(store, now) {
  for (const [key, record] of store) {
    if (record.resetAt <= now) store.delete(key);
  }
  while (store.size > 5000) store.delete(store.keys().next().value);
}

function checkRateLimit(key, limit, windowMs) {
  const now = Date.now();
  removeExpiredEntries(requestLimits, now);
  const current = requestLimits.get(key);
  if (!current || current.resetAt <= now) {
    requestLimits.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfter: 0 };
  }
  if (current.count >= limit) {
    return { allowed: false, retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1000)) };
  }
  current.count += 1;
  return { allowed: true, retryAfter: 0 };
}

function reserveVerificationAttempt(phoneKey) {
  const now = Date.now();
  removeExpiredEntries(verificationAttempts, now);
  let record = verificationAttempts.get(phoneKey);
  if (!record || record.resetAt <= now) {
    record = { count: 0, resetAt: now + 15 * 60 * 1000 };
    verificationAttempts.set(phoneKey, record);
  }
  if (record.count >= 5) return false;
  record.count += 1;
  return true;
}

function resetVerificationAttempts(phoneKey) {
  verificationAttempts.delete(phoneKey);
}

function getTwilioConfig() {
  const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_VERIFY_SERVICE_SID } = process.env;
  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_VERIFY_SERVICE_SID) return null;
  return { accountSid: TWILIO_ACCOUNT_SID, authToken: TWILIO_AUTH_TOKEN, serviceSid: TWILIO_VERIFY_SERVICE_SID };
}

function isDemoMode() {
  return String(process.env.DEMO_MODE || "").toLowerCase() === "true";
}

async function callTwilioVerify(action, fields, config) {
  const endpoint = `https://verify.twilio.com/v2/Services/${encodeURIComponent(config.serviceSid)}/${action}`;
  const headers = {
    Authorization: `Basic ${Buffer.from(`${config.accountSid}:${config.authToken}`).toString("base64")}`,
    "Content-Type": "application/x-www-form-urlencoded",
  };
  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    body: new URLSearchParams(fields),
  });
  let payload = null;
  if (response.ok) payload = await response.json();
  return { ok: response.ok, status: response.status, payload };
}

module.exports = {
  callTwilioVerify,
  checkRateLimit,
  getClientIp,
  getTwilioConfig,
  hashKey,
  isDemoMode,
  methodIsPost,
  parseJsonBody,
  resetVerificationAttempts,
  respond,
  reserveVerificationAttempt,
  validE164,
};
