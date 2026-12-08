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
  validE164,
} = require("./_shared");

module.exports = async function sendCode(request, response) {
  if (!methodIsPost(request, response)) return;
  const body = parseJsonBody(request);
  const phone = body && body.phone;
  if (!validE164(phone)) {
    respond(response, 400, { ok: false, code: "INVALID_PHONE", message: "Укажите номер в международном формате E.164." });
    return;
  }

  const phoneKey = hashKey(phone);
  const ipKey = hashKey(getClientIp(request));
  const ipLimit = checkRateLimit(`send-ip:${ipKey}`, 10, 60 * 60 * 1000);
  const phoneLimit = checkRateLimit(`send-phone:${phoneKey}`, 1, 60 * 1000);
  if (!ipLimit.allowed || !phoneLimit.allowed) {
    const retryAfter = Math.max(ipLimit.retryAfter, phoneLimit.retryAfter);
    response.setHeader("Retry-After", String(retryAfter));
    respond(response, 429, {
      ok: false,
      code: "RATE_LIMITED",
      retryAfter,
      message: "Слишком много запросов. Повторите попытку позже.",
    });
    return;
  }

  if (isDemoMode()) {
    resetVerificationAttempts(phoneKey);
    respond(response, 200, { ok: true, demo: true });
    return;
  }

  const config = getTwilioConfig();
  if (!config) {
    respond(response, 503, {
      ok: false,
      code: "SMS_NOT_CONFIGURED",
      message: "СМС-сервис не настроен.",
    });
    return;
  }

  try {
    const result = await callTwilioVerify("Verifications", { To: phone, Channel: "sms" }, config);
    if (!result.ok) {
      respond(response, 502, { ok: false, code: "SMS_PROVIDER_ERROR", message: "Не удалось отправить СМС. Попробуйте позже." });
      return;
    }
    resetVerificationAttempts(phoneKey);
    respond(response, 200, { ok: true, demo: false });
  } catch (error) {
    respond(response, 502, { ok: false, code: "SMS_PROVIDER_ERROR", message: "Не удалось отправить СМС. Попробуйте позже." });
  }
};
