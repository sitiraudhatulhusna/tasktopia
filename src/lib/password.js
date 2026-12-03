/** Password rules – also enforce the same rules in Supabase Auth settings (server side). */
export const PASSWORD_RULES = [
  { id: "len", label: "At least 8 characters", test: (p) => p.length >= 8 },
  { id: "letter", label: "A letter", test: (p) => /[a-z]/i.test(p) },
  { id: "number", label: "A number", test: (p) => /\d/.test(p) },
];

const COMMON = ["password", "12345678", "123456789", "qwerty123", "password1", "iloveyou", "abc12345", "11111111", "upm12345"];

/** 0–4 score for the strength meter. */
export function passwordScore(p) {
  if (!p) return 0;
  if (COMMON.includes(p.toLowerCase())) return 1;
  let score = 0;
  if (p.length >= 8) score++;
  if (p.length >= 12) score++;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) score++;
  if (/\d/.test(p) && /[^a-z0-9]/i.test(p)) score++;
  const meetsRules = PASSWORD_RULES.every((r) => r.test(p));
  return meetsRules ? Math.max(score, 2) : Math.min(score, 1);
}

export const STRENGTH = [
  { label: "Too weak", cls: "progress-error" },
  { label: "Weak", cls: "progress-error" },
  { label: "Okay", cls: "progress-warning" },
  { label: "Good", cls: "progress-success" },
  { label: "Strong", cls: "progress-success" },
];

export function passwordProblem(p) {
  if (COMMON.includes(p.toLowerCase())) return "That password is too common – choose something harder to guess.";
  const missing = PASSWORD_RULES.filter((r) => !r.test(p));
  return missing.length ? "Password needs at least 8 characters, including a letter and a number." : "";
}
