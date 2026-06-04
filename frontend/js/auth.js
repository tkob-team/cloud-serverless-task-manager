(function () {
  const AUTH_STORAGE_KEYS = {
    idToken: "csc11006.auth.idToken",
    accessToken: "csc11006.auth.accessToken",
    refreshToken: "csc11006.auth.refreshToken",
    expiresAt: "csc11006.auth.expiresAt",
    email: "csc11006.auth.email",
  };
  let toastTimerId = null;
  let passwordToggleDelegationBound = false;
  let confirmRedirectTimerId = null;

  function getConfig() {
    return window.APP_CONFIG || {};
  }

  function normalizeEmail(email) {
    return String(email || "").trim().toLowerCase();
  }

  function getAuthToastRegion() {
    let region = document.getElementById("authToastRegion");
    if (region) {
      return region;
    }

    region = document.createElement("div");
    region.id = "authToastRegion";
    region.className = "toast-region";
    region.setAttribute("role", "status");
    region.setAttribute("aria-live", "polite");
    region.setAttribute("aria-atomic", "true");
    document.body.append(region);
    return region;
  }

  function showToast(message, type) {
    if (!message) {
      return;
    }

    const region = getAuthToastRegion();

    if (toastTimerId) {
      clearTimeout(toastTimerId);
      toastTimerId = null;
    }

    region.innerHTML = "";

    const toast = document.createElement("div");
    toast.className = "toast";

    if (type === "success") {
      toast.classList.add("toast-success");
    } else if (type === "error") {
      toast.classList.add("toast-error");
    }

    toast.textContent = message;
    region.append(toast);

    toastTimerId = setTimeout(() => {
      toast.remove();
      toastTimerId = null;
    }, 3500);
  }

  function isPlaceholder(value) {
    if (typeof value !== "string") {
      return true;
    }

    const trimmed = value.trim();
    return !trimmed || trimmed.includes("<") || trimmed.includes(">");
  }

  function isCognitoConfigReady() {
    const config = getConfig();
    return !isPlaceholder(config.COGNITO_REGION) && !isPlaceholder(config.COGNITO_USER_POOL_ID) && !isPlaceholder(config.COGNITO_CLIENT_ID);
  }

  function getConfigErrorMessage() {
    return "Cognito configuration is not ready. Update APP_CONFIG in frontend/js/config.js.";
  }

  function createAuthError(message, code) {
    const error = new Error(message);
    if (code) {
      error.code = code;
    }
    return error;
  }

  function setStatus(element, message, type, options = {}) {
    if (!element) {
      return;
    }

    element.textContent = message || "";
    element.classList.remove("status-error", "status-success");
    if (type === "error") {
      element.classList.add("status-error");
    }
    if (type === "success") {
      element.classList.add("status-success");
    }

    const shouldToast = options.toast ?? (type === "error" || type === "success");
    if (shouldToast && message) {
      showToast(message, type);
    }
  }

  function getEyeIcon(isVisible) {
    if (isVisible) {
      return `
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M2 12s3.8-6.6 10-6.6S22 12 22 12s-3.8 6.6-10 6.6S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3.2" />
      </svg>
    `;
    }

    return `
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M3 4.5 19.5 21" />
          <path d="M10.6 10.7a2 2 0 0 0 2.7 2.7" />
          <path d="M9.8 5.6A11.6 11.6 0 0 1 12 5.4c5.3 0 9.1 3.8 10 6.6-.4 1.2-1.5 2.8-3.2 4.2" />
          <path d="M6.3 7.2C4.1 8.5 2.6 10.5 2 12c.9 2.8 4.7 6.6 10 6.6 1.6 0 3-.3 4.3-.8" />
        </svg>
      `;
  }

  function resolvePasswordTarget(button) {
    const selector = button.dataset.passwordTarget;
    if (!selector) {
      return null;
    }

    const nearestForm = button.closest("form");
    if (nearestForm) {
      const withinForm = nearestForm.querySelector(selector);
      if (withinForm) {
        return withinForm;
      }
    }

    return document.querySelector(selector);
  }

  function updatePasswordToggleButton(button, input) {
    const isVisible = input.type === "text";
    button.innerHTML = getEyeIcon(isVisible);
    button.setAttribute("aria-label", isVisible ? "Hide password" : "Show password");
    button.setAttribute("title", isVisible ? "Hide password" : "Show password");
  }

  function setupPasswordToggles() {
    const toggles = document.querySelectorAll("[data-password-toggle]");
    toggles.forEach((button) => {
      button.type = "button";
      button.tabIndex = -1;
      button.setAttribute("tabindex", "-1");

      const targetInput = resolvePasswordTarget(button);
      if (!targetInput) {
        return;
      }

      updatePasswordToggleButton(button, targetInput);
    });

    if (passwordToggleDelegationBound) {
      return;
    }

    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-password-toggle]");
      if (!button) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();

      const targetInput = resolvePasswordTarget(button);
      if (!targetInput) {
        return;
      }

      targetInput.type = targetInput.type === "password" ? "text" : "password";
      updatePasswordToggleButton(button, targetInput);
    });

    passwordToggleDelegationBound = true;
  }

  function saveSession(authResult, email) {
    const nowSeconds = Math.floor(Date.now() / 1000);
    const expiresIn = Number(authResult.ExpiresIn || 3600);

    sessionStorage.setItem(AUTH_STORAGE_KEYS.idToken, authResult.IdToken || "");
    sessionStorage.setItem(AUTH_STORAGE_KEYS.accessToken, authResult.AccessToken || "");
    sessionStorage.setItem(AUTH_STORAGE_KEYS.refreshToken, authResult.RefreshToken || "");
    sessionStorage.setItem(AUTH_STORAGE_KEYS.expiresAt, String(nowSeconds + expiresIn));
    sessionStorage.setItem(AUTH_STORAGE_KEYS.email, email || "");
  }

  function clearSession() {
    Object.values(AUTH_STORAGE_KEYS).forEach((key) => sessionStorage.removeItem(key));
  }

  async function callCognito(target, payload) {
    if (!isCognitoConfigReady()) {
      throw new Error(getConfigErrorMessage());
    }

    const config = getConfig();
    const endpoint = `https://cognito-idp.${config.COGNITO_REGION}.amazonaws.com/`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-amz-json-1.1",
        "X-Amz-Target": `AWSCognitoIdentityProviderService.${target}`,
      },
      body: JSON.stringify(payload),
    });

    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
      const rawType = body.__type || body.code || "";
      const errorType = typeof rawType === "string" ? rawType.split("#").pop() : "";
      const message = body.message || body.Message || "Authentication request failed.";

      if (errorType === "NotAuthorizedException") {
        if (/confirm/i.test(message)) {
          throw new Error("This account is already confirmed. Please sign in.");
        }
        throw new Error("Incorrect email or password.");
      }

      if (errorType === "UserNotConfirmedException") {
        throw new Error("Account is not confirmed yet. Check your email for the verification step.");
      }

      if (errorType === "UsernameExistsException") {
        throw createAuthError(
          "This email is already registered. If you have not verified it yet, confirm your account.",
          "UsernameExistsException"
        );
      }

      if (errorType === "InvalidPasswordException") {
        throw new Error("Password does not meet Cognito policy requirements.");
      }

      if (errorType === "CodeMismatchException") {
        throw new Error("Invalid verification code. Check the code in your email and try again.");
      }

      if (errorType === "ExpiredCodeException") {
        throw new Error("Verification code expired. Request a new code and try again.");
      }

      if (errorType === "UserNotFoundException") {
        throw new Error("No account was found for this email.");
      }

      if (errorType === "LimitExceededException") {
        throw new Error("Too many attempts. Please wait a moment and try again.");
      }

      throw new Error(message);
    }

    return body;
  }

  async function signUp(email, password) {
    const config = getConfig();
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail || !password) {
      throw new Error("Email and password are required.");
    }

    return callCognito("SignUp", {
      ClientId: config.COGNITO_CLIENT_ID,
      Username: normalizedEmail,
      Password: password,
      UserAttributes: [
        {
          Name: "email",
          Value: normalizedEmail,
        },
      ],
    });
  }

  async function confirmSignUp(email, confirmationCode) {
    const config = getConfig();
    const normalizedEmail = normalizeEmail(email);
    const code = String(confirmationCode || "").trim();

    if (!normalizedEmail) {
      throw new Error("Email is required.");
    }

    if (!code) {
      throw new Error("Verification code is required.");
    }

    return callCognito("ConfirmSignUp", {
      ClientId: config.COGNITO_CLIENT_ID,
      Username: normalizedEmail,
      ConfirmationCode: code,
    });
  }

  async function resendConfirmationCode(email) {
    const config = getConfig();
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail) {
      throw new Error("Email is required before resending a code.");
    }

    return callCognito("ResendConfirmationCode", {
      ClientId: config.COGNITO_CLIENT_ID,
      Username: normalizedEmail,
    });
  }

  async function login(email, password) {
    const config = getConfig();
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail || !password) {
      throw new Error("Email and password are required.");
    }

    const response = await callCognito("InitiateAuth", {
      AuthFlow: "USER_PASSWORD_AUTH",
      ClientId: config.COGNITO_CLIENT_ID,
      AuthParameters: {
        USERNAME: normalizedEmail,
        PASSWORD: password,
      },
    });

    const result = response.AuthenticationResult;
    if (!result || !result.IdToken) {
      throw new Error("Login did not return an ID token.");
    }

    saveSession(result, normalizedEmail);
    return result;
  }

  function getIdToken() {
    const token = sessionStorage.getItem(AUTH_STORAGE_KEYS.idToken);
    const expiresAt = Number(sessionStorage.getItem(AUTH_STORAGE_KEYS.expiresAt) || 0);

    if (!token) {
      return null;
    }

    if (expiresAt > 0) {
      const nowSeconds = Math.floor(Date.now() / 1000);
      if (nowSeconds >= expiresAt) {
        clearSession();
        return null;
      }
    }

    return token;
  }

  function isAuthenticated() {
    return !!getIdToken();
  }

  function logout() {
    clearSession();
    window.location.href = "./login.html";
  }

  function requireAuth() {
    if (!isAuthenticated()) {
      window.location.href = "./login.html";
      return false;
    }

    return true;
  }

  async function handleLoginSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const status = document.getElementById("loginStatus");
    const formData = new FormData(form);

    setStatus(status, "Signing in...");

    try {
      await login(formData.get("email"), formData.get("password"));
      setStatus(status, "Sign in successful. Redirecting...", "success", { toast: false });
      window.location.href = "./index.html";
    } catch (error) {
      setStatus(status, error.message || "Unable to sign in.", "error");
    }
  }

  function setButtonPending(button, isPending, pendingText) {
    if (!button) {
      return;
    }

    if (isPending) {
      button.dataset.defaultText = button.textContent;
      button.textContent = pendingText;
      button.disabled = true;
      return;
    }

    button.disabled = false;
    if (button.dataset.defaultText) {
      button.textContent = button.dataset.defaultText;
      delete button.dataset.defaultText;
    }
  }

  function getConfirmPageUrl(email) {
    const normalizedEmail = normalizeEmail(email);
    const query = normalizedEmail ? `?email=${encodeURIComponent(normalizedEmail)}` : "";
    return `./confirm.html${query}`;
  }

  function setSignupConfirmPrompt(email, isVisible) {
    const prompt = document.getElementById("signupConfirmPrompt");
    const link = document.getElementById("signupConfirmLink");

    if (!prompt || !link) {
      return;
    }

    if (!isVisible) {
      prompt.hidden = true;
      link.href = "./confirm.html";
      return;
    }

    link.href = getConfirmPageUrl(email);
    prompt.hidden = false;
  }

  function prefillConfirmEmailFromQuery() {
    const emailInput = document.getElementById("confirmEmailInput");
    const codeInput = document.getElementById("confirmCodeInput");

    if (!emailInput) {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const email = normalizeEmail(params.get("email"));
    if (email) {
      emailInput.value = email;
      emailInput.readOnly = true;
      emailInput.setAttribute("aria-readonly", "true");
      if (codeInput) {
        codeInput.focus();
      }
      return;
    }

    emailInput.focus();
  }

  function scheduleConfirmRedirect() {
    if (confirmRedirectTimerId) {
      return;
    }

    confirmRedirectTimerId = setTimeout(() => {
      window.location.href = "./login.html";
    }, 5000);
  }

  function lockConfirmPageAfterSuccess() {
    const emailInput = document.getElementById("confirmEmailInput");
    const codeInput = document.getElementById("confirmCodeInput");
    const confirmButton = document.getElementById("confirmAccountButton");
    const resendButton = document.getElementById("resendCodeButton");
    const confirmedLoginLink = document.getElementById("confirmedLoginLink");
    const defaultLoginLink = document.getElementById("defaultConfirmLoginLink");

    if (emailInput) {
      emailInput.readOnly = true;
      emailInput.setAttribute("aria-readonly", "true");
    }
    if (codeInput) {
      codeInput.readOnly = true;
      codeInput.setAttribute("aria-readonly", "true");
    }
    if (confirmButton) {
      confirmButton.disabled = true;
    }
    if (resendButton) {
      resendButton.disabled = true;
    }
    if (defaultLoginLink) {
      defaultLoginLink.hidden = true;
    }
    if (confirmedLoginLink) {
      confirmedLoginLink.hidden = false;
    }

    scheduleConfirmRedirect();
  }

  async function handleSignupSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const status = document.getElementById("signupStatus");
    const submitButton = form.querySelector('button[type="submit"]');
    const formData = new FormData(form);
    const email = normalizeEmail(formData.get("email"));
    const password = String(formData.get("password") || "");
    const confirmPassword = String(formData.get("confirmPassword") || "");

    setSignupConfirmPrompt("", false);
    setStatus(status, "Creating account...");

    if (!password) {
      setStatus(status, "Password is required.", "error");
      return;
    }

    if (!confirmPassword) {
      setStatus(status, "Confirm password is required.", "error");
      return;
    }

    if (password !== confirmPassword) {
      setStatus(status, "Passwords do not match. Please re-enter them.", "error");
      return;
    }

    try {
      setButtonPending(submitButton, true, "Creating...");
      const response = await signUp(email, password);
      if (response.UserConfirmed) {
        setStatus(status, "Account created and already confirmed. You can sign in now.", "success");
      } else {
        setStatus(status, "Account created. Redirecting to confirmation page...", "success");
        window.location.href = getConfirmPageUrl(email);
      }
    } catch (error) {
      setStatus(status, error.message || "Unable to create account.", "error");
      if (error.code === "UsernameExistsException") {
        setSignupConfirmPrompt(email, true);
      }
    } finally {
      setButtonPending(submitButton, false, "Creating...");
    }
  }

  async function handleConfirmSignupSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const status = document.getElementById("confirmStatus");
    const submitButton = document.getElementById("confirmAccountButton");
    const loginLink = document.getElementById("confirmedLoginLink");
    const formData = new FormData(form);

    setStatus(status, "Confirming account...");

    try {
      setButtonPending(submitButton, true, "Confirming...");
      await confirmSignUp(formData.get("email"), formData.get("confirmationCode"));
      setStatus(status, "Account confirmed. Redirecting to sign in in 5 seconds...", "success");
      lockConfirmPageAfterSuccess();
    } catch (error) {
      setStatus(status, error.message || "Unable to confirm account.", "error");
      if (/already confirmed/i.test(error.message || "") && loginLink) {
        loginLink.hidden = false;
      }
    } finally {
      if (!confirmRedirectTimerId) {
        setButtonPending(submitButton, false, "Confirming...");
      }
    }
  }

  async function handleResendCodeClick() {
    const emailInput = document.getElementById("confirmEmailInput");
    const status = document.getElementById("confirmStatus");
    const resendButton = document.getElementById("resendCodeButton");

    setStatus(status, "Sending a new code...");

    try {
      setButtonPending(resendButton, true, "Sending...");
      await resendConfirmationCode(emailInput ? emailInput.value : "");
      setStatus(status, "New verification code sent. Check your email or spam folder.", "success");
    } catch (error) {
      setStatus(status, error.message || "Unable to resend verification code.", "error");
    } finally {
      setButtonPending(resendButton, false, "Sending...");
    }
  }

  function initAuthPages() {
    const loginForm = document.getElementById("loginForm");
    const signupForm = document.getElementById("signupForm");
    const confirmForm = document.getElementById("confirmForm");
    const resendCodeButton = document.getElementById("resendCodeButton");
    const loginStatus = document.getElementById("loginStatus");
    const signupStatus = document.getElementById("signupStatus");

    if (loginForm) {
      loginForm.addEventListener("submit", handleLoginSubmit);
      if (!isCognitoConfigReady()) {
        setStatus(loginStatus, getConfigErrorMessage(), "error", { toast: false });
      }
    }

    if (signupForm) {
      signupForm.addEventListener("submit", handleSignupSubmit);
      if (!isCognitoConfigReady()) {
        setStatus(signupStatus, getConfigErrorMessage(), "error", { toast: false });
      }
    }

    if (confirmForm) {
      confirmForm.addEventListener("submit", handleConfirmSignupSubmit);
      prefillConfirmEmailFromQuery();
    }

    if (resendCodeButton) {
      resendCodeButton.addEventListener("click", handleResendCodeClick);
    }

    const page = window.location.pathname.toLowerCase();
    const isAuthPage = page.endsWith("/login.html") || page.endsWith("/signup.html");

    if (isAuthPage && isAuthenticated()) {
      window.location.href = "./index.html";
    }

    setupPasswordToggles();
  }

  window.auth = {
    signUp,
    confirmSignUp,
    login,
    logout,
    getIdToken,
    isAuthenticated,
    requireAuth,
    isCognitoConfigReady,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAuthPages, { once: true });
  } else {
    initAuthPages();
  }
})();
