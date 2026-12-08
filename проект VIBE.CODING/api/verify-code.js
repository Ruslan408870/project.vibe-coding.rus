const {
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
} = require("./_shared");

module.exports = async function verifyCode(request, response) {
  if (!methodIsPost(request, response)) return;
  const body = parseJsonBody(request);
  const phone = body && body.phone;
  const code = body && body.code;
  if (!validE164(phone) || typeof code !== "string" || !/^\d{6}$/.test(code)) {
    respond(response, 400, { ok: false, code: "INVALID_PHONE", message: "Проверьте номер телефона и 6-значный код." });
    return;
  }

  const phoneKey = hashKey(phone);
  const ipKey = hashKey(getClientIp(request));
  const ipLimit = checkRateLimit(`verify-ip:${ipKey}`, 30, 15 * 60 * 1000);
  if (!ipLimit.allowed) {
    response.setHeader("Retry-After", String(ipLimit.retryAfter));
    respond(response, 429, {
      ok: false,
      code: "RATE_LIMITED",
      retryAfter: ipLimit.retryAfter,
      message: "Слишком много попыток. Повторите позже.",
    });
    return;
  }

  const demoMode = isDemoMode();
  const config = demoMode ? null : getTwilioConfig();
  if (!demoMode && !config) {
    respond(response, 503, {
      ok: false,
      code: "SMS_NOT_CONFIGURED",
      message: "СМС-сервис не настроен.",
    });
    return;
  }

  if (!reserveVerificationAttempt(phoneKey)) {
    respond(response, 429, {
      ok: false,
      code: "MAX_ATTEMPTS",
      message: "Достигнут лимит попыток. Запросите новый код позже.",
    });
    return;
  }

  if (demoMode) {
    if (code !== "123456") {
      respond(response, 400, { ok: false, code: "INVALID_CODE", message: "Код неверный или устарел." });
      return;
    }
    resetVerificationAttempts(phoneKey);
    respond(response, 200, { ok: true, verified: true, demo: true });
    return;
  }

  try {
    const result = await callTwilioVerify("VerificationCheck", { To: phone, Code: code }, config);
    if (result.status === 429) {
      respond(response, 429, { ok: false, code: "RATE_LIMITED", message: "Слишком много попыток. Повторите позже." });
      return;
    }
    if (!result.ok || !result.payload || result.payload.status !== "approved") {
      respond(response, 400, { ok: false, code: "INVALID_CODE", message: "Код неверный или устарел." });
      return;
    }
    resetVerificationAttempts(phoneKey);
    respond(response, 200, { ok: true, verified: true });
  } catch (error) {
    respond(response, 502, { ok: false, code: "SMS_PROVIDER_ERROR", message: "Не удалось проверить код. Попробуйте позже." });
  }
};
