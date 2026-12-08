// Регистрация и подтверждение телефона через серверные функции VitaLife.
document.addEventListener("DOMContentLoaded", () => {
  const t = window.t;
  const accountKey = "vitalife-account-v1";
  const modal = document.querySelector("#auth-modal");
  const dialog = modal.querySelector(".auth-dialog");
  const trigger = document.querySelector("#auth-trigger");
  const greeting = document.querySelector("#auth-greeting");
  const logoutButton = document.querySelector("#auth-logout");
  const closeButton = document.querySelector("#auth-close");
  const registrationForm = document.querySelector("#auth-registration-form");
  const codeForm = document.querySelector("#auth-code-form");
  const nameInput = document.querySelector("#auth-name");
  const phoneInput = document.querySelector("#auth-phone");
  const consentInput = document.querySelector("#auth-consent");
  const codeInput = document.querySelector("#auth-code");
  const statusElement = document.querySelector("#auth-status");
  const demoNote = document.querySelector("#auth-demo-note");
  const sendButton = document.querySelector("#auth-send");
  const verifyButton = document.querySelector("#auth-verify");
  const resendButton = document.querySelector("#auth-resend");
  const changePhoneButton = document.querySelector("#auth-change-phone");
  const consentError = document.querySelector("#auth-consent-error");
  let account = readAccount();
  let country = null;
  let previousDialCode = "+1";
  let pendingName = "";
  let pendingPhone = "";
  let attempts = 0;
  let resendTimer = null;
  let secondsRemaining = 0;
  let statusKey = "";
  let statusIsError = false;
  let statusValues = {};
  let returnFocus = null;

  function readAccount() {
    try {
      const saved = JSON.parse(localStorage.getItem(accountKey) || "null");
      if (!saved || typeof saved.name !== "string" || typeof saved.phone !== "string") return null;
      return saved;
    } catch (error) {
      console.error("Не удалось прочитать данные аккаунта из браузера.", error);
      return null;
    }
  }

  function normalizedPhone(value) {
    return value.trim().replace(/[()\s.-]/g, "");
  }

  function isE164(value) {
    return /^\+[1-9]\d{7,14}$/.test(value);
  }

  function setStatus(key, values = {}, isError = false) {
    statusKey = key;
    statusValues = values;
    statusIsError = isError;
    statusElement.textContent = t(key, values);
    statusElement.classList.toggle("is-error", isError);
    statusElement.hidden = false;
  }

  function refreshStatus() {
    if (statusKey) setStatus(statusKey, statusValues, statusIsError);
  }

  function updateHeader() {
    const isSignedIn = Boolean(account);
    trigger.hidden = isSignedIn;
    greeting.hidden = !isSignedIn;
    logoutButton.hidden = !isSignedIn;
    if (account) greeting.textContent = t("authGreeting", { name: account.name });
    else greeting.textContent = "";
  }

  function fillTrialForm() {
    if (!account) return;
    const trialName = document.querySelector("#name");
    const trialPhone = document.querySelector("#phone");
    trialName.value = account.name;
    trialPhone.value = account.phone;
  }

  function updatePhonePrefix(nextCountry) {
    country = nextCountry || null;
    const nextDialCode = country && country.dial ? country.dial : "+1";
    const currentValue = phoneInput.value.trim();
    if (!currentValue || currentValue === previousDialCode) phoneInput.value = nextDialCode;
    previousDialCode = nextDialCode;
  }

  function clearFieldError(field) {
    const row = field.closest(".form-row");
    if (row) {
      row.classList.remove("has-error");
      const error = row.querySelector(".field-error");
      if (error) error.textContent = "";
    }
    if (field === consentInput) consentError.textContent = "";
  }

  function setFieldError(field, message) {
    const row = field.closest(".form-row");
    if (row) {
      row.classList.add("has-error");
      const error = row.querySelector(".field-error");
      if (error) error.textContent = message;
    } else if (field === consentInput) {
      consentError.textContent = message;
    }
  }

  function startResendCountdown(duration = 60) {
    window.clearInterval(resendTimer);
    secondsRemaining = duration;
    resendButton.disabled = true;
    resendButton.textContent = t("authResendWait", { seconds: secondsRemaining });
    resendTimer = window.setInterval(() => {
      secondsRemaining -= 1;
      if (secondsRemaining <= 0) {
        window.clearInterval(resendTimer);
        resendTimer = null;
        secondsRemaining = 0;
        resendButton.disabled = false;
        if (!registrationForm.hidden) sendButton.disabled = false;
        resendButton.textContent = t("authResend");
        return;
      }
      resendButton.textContent = t("authResendWait", { seconds: secondsRemaining });
    }, 1000);
    if (!registrationForm.hidden) sendButton.disabled = true;
  }

  function translateButtons() {
    if (resendTimer) resendButton.textContent = t("authResendWait", { seconds: secondsRemaining });
    else resendButton.textContent = t("authResend");
  }

  function openModal() {
    returnFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("menu-open");
    if (pendingPhone) {
      registrationForm.hidden = true;
      codeForm.hidden = false;
      codeInput.focus();
    } else {
      registrationForm.hidden = false;
      codeForm.hidden = true;
      nameInput.focus();
    }
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("menu-open");
    if (returnFocus && !returnFocus.hidden && typeof returnFocus.focus === "function") returnFocus.focus();
    else if (!trigger.hidden) trigger.focus();
    else if (!logoutButton.hidden) logoutButton.focus();
  }

  function errorKeyFor(code) {
    const errors = {
      INVALID_PHONE: "authErrorInvalidPhone",
      SMS_NOT_CONFIGURED: "authErrorSmsNotConfigured",
      RATE_LIMITED: "authErrorRateLimited",
      SMS_PROVIDER_ERROR: "authErrorSmsProvider",
      INVALID_CODE: "authErrorInvalidCode",
      MAX_ATTEMPTS: "authErrorMaxAttempts",
    };
    return errors[code] || "authErrorRequest";
  }

  async function postJson(path, data) {
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    let payload;
    try {
      payload = await response.json();
    } catch (error) {
      throw new Error("INVALID_SERVER_RESPONSE");
    }
    return { response, payload };
  }

  async function requestCode(phone) {
    sendButton.disabled = true;
    resendButton.disabled = true;
    setStatus("authSending");
    try {
      const { response, payload } = await postJson("/api/send-code", { phone });
      if (!response.ok || !payload.ok) {
        setStatus(errorKeyFor(payload.code), {}, true);
        if (response.status === 429 && Number.isFinite(payload.retryAfter)) {
          startResendCountdown(Math.max(1, payload.retryAfter));
        }
        return false;
      }
      attempts = 0;
      codeInput.value = "";
      registrationForm.hidden = true;
      codeForm.hidden = false;
      demoNote.hidden = payload.demo !== true;
      setStatus("authCodeSent");
      startResendCountdown(60);
      codeInput.focus();
      return true;
    } catch (error) {
      console.error("Не удалось отправить запрос на SMS-код.");
      setStatus("authErrorRequest", {}, true);
      return false;
    } finally {
      sendButton.disabled = !registrationForm.hidden && Boolean(resendTimer);
      if (!resendTimer) resendButton.disabled = false;
    }
  }

  function validateRegistration() {
    let valid = true;
    const name = nameInput.value.trim();
    const phone = normalizedPhone(phoneInput.value);
    clearFieldError(nameInput);
    clearFieldError(phoneInput);
    clearFieldError(consentInput);
    if (name.length < 2) {
      setFieldError(nameInput, t("authNameError"));
      valid = false;
    }
    if (!isE164(phone)) {
      setFieldError(phoneInput, t("authPhoneError"));
      valid = false;
    }
    if (!consentInput.checked) {
      setFieldError(consentInput, t("authConsentError"));
      valid = false;
    }
    if (!valid) {
      const firstInvalid = registrationForm.querySelector(".has-error input, .auth-consent-row input:not(:checked)");
      if (firstInvalid) firstInvalid.focus();
    }
    return valid ? { name, phone } : null;
  }

  trigger.addEventListener("click", openModal);
  closeButton.addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (modal.hidden) return;
    if (event.key === "Escape") {
      closeModal();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = [...dialog.querySelectorAll("button:not(:disabled), input:not(:disabled):not([type=hidden])")]
      .filter((element) => !element.closest("[hidden]"));
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  registrationForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const registration = validateRegistration();
    if (!registration) return;
    pendingName = registration.name;
    pendingPhone = registration.phone;
    await requestCode(pendingPhone);
  });

  codeInput.addEventListener("input", () => {
    codeInput.value = codeInput.value.replace(/\D/g, "").slice(0, 6);
    clearFieldError(codeInput);
  });
  codeForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const code = codeInput.value.trim();
    clearFieldError(codeInput);
    if (!/^\d{6}$/.test(code)) {
      setFieldError(codeInput, t("authCodeError"));
      codeInput.focus();
      return;
    }
    if (attempts >= 5) {
      setStatus("authErrorMaxAttempts", {}, true);
      verifyButton.disabled = true;
      return;
    }
    attempts += 1;
    verifyButton.disabled = true;
    try {
      const { response, payload } = await postJson("/api/verify-code", { phone: pendingPhone, code });
      if (!response.ok || !payload.ok) {
        const key = errorKeyFor(payload.code);
        setStatus(key, {}, true);
        if (payload.code === "MAX_ATTEMPTS" || attempts >= 5) {
          verifyButton.disabled = true;
          setStatus("authErrorMaxAttempts", {}, true);
        }
        return;
      }
      const nextAccount = {
        name: pendingName,
        phone: pendingPhone,
        country: country ? country.code : "",
        language: window.VitaI18n.getLanguage(),
      };
      try {
        localStorage.setItem(accountKey, JSON.stringify(nextAccount));
        account = nextAccount;
        updateHeader();
        fillTrialForm();
        setStatus("authVerified");
        window.setTimeout(closeModal, 900);
      } catch (error) {
        account = nextAccount;
        updateHeader();
        fillTrialForm();
        setStatus("authErrorStorage", {}, true);
      }
    } catch (error) {
      attempts = Math.max(0, attempts - 1);
      console.error("Не удалось проверить SMS-код.");
      setStatus("authErrorRequest", {}, true);
    } finally {
      if (attempts < 5) verifyButton.disabled = false;
    }
  });

  resendButton.addEventListener("click", async () => {
    if (resendButton.disabled || !pendingPhone) return;
    await requestCode(pendingPhone);
  });
  changePhoneButton.addEventListener("click", () => {
    pendingName = "";
    pendingPhone = "";
    attempts = 0;
    window.clearInterval(resendTimer);
    resendTimer = null;
    secondsRemaining = 0;
    resendButton.disabled = false;
    resendButton.textContent = t("authResend");
    codeForm.reset();
    registrationForm.hidden = false;
    codeForm.hidden = true;
    demoNote.hidden = true;
    statusElement.hidden = true;
    statusKey = "";
    nameInput.focus();
  });
  logoutButton.addEventListener("click", () => {
    try {
      localStorage.removeItem(accountKey);
    } catch (error) {
      console.error("Не удалось удалить локальные данные аккаунта.");
      setStatus("authErrorStorage", {}, true);
      openModal();
      return;
    }
    account = null;
    updateHeader();
    document.querySelector("#name").value = "";
    document.querySelector("#phone").value = "";
  });

  [nameInput, phoneInput, consentInput].forEach((field) => {
    field.addEventListener("input", () => clearFieldError(field));
    field.addEventListener("change", () => clearFieldError(field));
  });
  document.addEventListener("vitalife:countrychange", (event) => {
    updatePhonePrefix(event.detail ? event.detail.country : null);
  });
  document.addEventListener("vitalife:languagechange", () => {
    updateHeader();
    refreshStatus();
    translateButtons();
    if (demoNote.hidden === false) demoNote.textContent = t("authDemoNote");
    if (nameInput.closest(".form-row").classList.contains("has-error")) {
      setFieldError(nameInput, t("authNameError"));
    }
    if (phoneInput.closest(".form-row").classList.contains("has-error")) {
      setFieldError(phoneInput, t("authPhoneError"));
    }
    if (!consentInput.checked && consentError.textContent) {
      setFieldError(consentInput, t("authConsentError"));
    }
    if (codeInput.closest(".form-row").classList.contains("has-error")) {
      setFieldError(codeInput, t("authCodeError"));
    }
  });

  updatePhonePrefix(null);
  updateHeader();
  fillTrialForm();
  window.VitaAuth = { fillTrialForm };
});
