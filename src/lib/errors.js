/** Friendly messages for Supabase Auth errors. */
const AUTH_MESSAGES = {
  invalid_credentials: "Wrong email or password. Try again!",
  email_not_confirmed: "Please confirm your email first – check your inbox.",
  user_already_exists: "That email already has an account. Try logging in.",
  email_exists: "That email already has an account. Try logging in.",
  weak_password: "That password is too weak. Use 8+ characters with letters and numbers.",
  captcha_failed: "The security check failed. Please try it again.",
  email_address_invalid: "That email doesn't look right.",
  validation_failed: "Please check your email and password.",
  over_email_send_rate_limit: "Too many emails sent. Please wait a bit and try again.",
  over_request_rate_limit: "Too many attempts. Take a breather and try again soon.",
  signup_disabled: "Sign-ups are turned off for this app.",
};

export function authErrorMessage(error) {
  if (error?.code && AUTH_MESSAGES[error.code]) return AUTH_MESSAGES[error.code];
  if (error?.name === "AuthRetryableFetchError" || /fetch/i.test(error?.message || "")) {
    return "Can't reach the server. Check your connection and Supabase settings.";
  }
  return error?.message || "Something went wrong.";
}

/** Edge Function errors already carry a friendly message (see lib/api.js). */
export function functionErrorMessage(error) {
  return error?.message || "Something went wrong.";
}
