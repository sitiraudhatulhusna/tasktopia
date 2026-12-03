# 🔐 Tasktopia – Security Guide

This document explains **how Tasktopia is protected**, **which Supabase settings to switch on**, and **how to test the attacks yourself** before (or during) the security demo.

The design rule is **defence in depth**: every attack is stopped by more than one layer, so a single mistake can't expose data.

```
 Browser (publishable key only)
   │  ① HTTPS + security headers (CSP, no framing, no sniffing)
   │  ② Login: strong passwords · lockout after 5 fails · optional CAPTCHA · idle logout
   ▼
 Supabase Auth  ──▶ verified access token (JWT)
   │
   ├── READ  ─▶ Postgres ③ Row Level Security: only rows where user_id = auth.uid()
   │                     ④ browser role has SELECT only (no INSERT/UPDATE/DELETE privilege)
   │
   └── WRITE ─▶ Edge Function ⑤ token verified · ⑥ rate limit 60/min · ⑦ 16 KB body limit
                              ⑧ unknown fields rejected · ⑨ every value validated
                              ⑩ ownership check (404 if not yours) · ⑪ optional website allow-list
                     ▼
                Postgres ⑫ CHECK constraints · ⑬ triggers: same-owner links, owner can't change
```

---

## 1. What each attack runs into

| Attack a "hacker" might try | What stops it | Where |
|---|---|---|
| Read another student's tasks (browser console, REST API, Realtime) | **RLS** `using (auth.uid() = user_id)` – the database simply returns only your rows | `supabase/schema.sql` §2 |
| Insert / edit / delete rows directly with the publishable key | Browser roles have **no write privileges** + no write policies → `permission denied` | `schema.sql` §2, §4a |
| Call an Edge Function with another student's `taskId` | `getOwned()` compares the row's `user_id` with the verified caller → **404 "Task not found"** (doesn't even reveal it exists) | `functions/_shared/utils.ts` |
| Call a function without logging in, or with a fake / expired token | `requireUser()` asks Supabase Auth to verify the token → **401** | `utils.ts` |
| Smuggle extra fields, e.g. `{"title":"x","user_id":"<victim>"}` or `{"completed":true}` | **Unknown fields are rejected** (400). `user_id` always comes from the token | `handle()` in `utils.ts` |
| Bad input: wrong types, 10 000-char titles, invalid dates, fake colours | Server-side **validation** of every field + database **CHECK constraints** | `utils.ts`, `schema.sql` §1 |
| SQL injection (`'; DROP TABLE tasks; --` as a title) | No SQL is built from strings – supabase-js sends parameters to PostgREST; the text is stored as plain text | all functions |
| XSS (`<img src=x onerror=alert(1)>` as a task title) | React escapes all text (no `dangerouslySetInnerHTML`); **CSP** blocks inline / foreign scripts | React + `public/_headers` |
| Spam the API with a script (thousands of requests) | **Rate limit: 60 calls/minute per student** → 429; 16 KB body limit; max 300 tasks / 20 courses | `utils.ts`, functions |
| Link your task to someone else's course / log focus on their task | **Database triggers** reject it – even if a function had a bug | `schema.sql` §4b |
| Change a row's owner (`user_id`) to steal or plant data | **Trigger** makes `user_id` read-only after creation | `schema.sql` §4c |
| Guess passwords (brute force) | Supabase Auth rate limits · lockout after 5 failed logins · optional **CAPTCHA** | Supabase + `Login.jsx` |
| Weak passwords like `12345678` | 8+ characters with a letter and a number, common-password list, strength meter – and the same rule in Supabase settings | `lib/password.js` + dashboard |
| Find out which emails have accounts | Generic "Wrong email or password" message | `lib/errors.js` |
| Someone uses a logged-in lab PC later | **Auto-logout after 30 minutes** of inactivity | `hooks/useIdleLogout.js` |
| Clickjacking (load the site in a hidden iframe) | `X-Frame-Options: DENY` + CSP `frame-ancestors 'none'` | `public/_headers`, `vercel.json` |
| Another website calls your API with a user's session | Optional **ALLOWED_ORIGINS** list → 403 | `utils.ts` |
| Find the secret key in the website code | Only the **publishable** key is in the frontend. The secret key exists only inside Edge Functions. `.env.local` is git-ignored | `src/supabase.js` |

---

## 2. Supabase settings to switch on (5 minutes)

Do these in the Supabase dashboard **before the demo**:

1. **Run the latest `supabase/schema.sql`** in the SQL Editor (safe to re-run). It adds the hardening in section 4.
2. **Redeploy the functions:** `npm run deploy:functions`
3. **Password rules** – *Authentication → Sign In / Providers → Email*:
   - **Minimum password length:** `8`
   - **Password requirements:** *Letters and digits* (or stronger)
   - *Prevent use of leaked passwords* is only on paid plans – leave it if greyed out.
4. **Allowed websites** (optional but recommended once you have a public link):
   ```bash
   npx supabase secrets set ALLOWED_ORIGINS=http://localhost:5173,https://YOUR-SITE.netlify.app
   ```
5. **CAPTCHA** (optional, free) – blocks login bots:
   1. Create a free **Cloudflare Turnstile** widget (dash.cloudflare.com → Turnstile → Add widget) for `localhost` and your Netlify domain.
   2. Supabase → *Authentication → Attack Protection* → **Enable CAPTCHA** → Turnstile → paste the **Secret key**.
   3. Put the **Site key** in `.env.local`: `VITE_TURNSTILE_SITE_KEY=...` and restart `npm run dev`.
6. **Security Advisor** – *Advisors → Security Advisor* → **Rerun**. There should be no errors.
7. **Deploy with headers** – when you `npm run build`, the `public/_headers` file (Netlify) / `vercel.json` (Vercel) adds the security headers automatically.

---

## 3. Test it yourself (the same things a lecturer will try)

Log in to Tasktopia, press **F12 → Console**, and paste this setup (use your own URL and publishable key):

```js
const URL = "https://YOUR-REF.supabase.co";
const KEY = "sb_publishable_YOUR_KEY";
const s = JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => k.endsWith("-auth-token"))));
const H = { apikey: KEY, Authorization: `Bearer ${s.access_token}`, "Content-Type": "application/json" };
const rest = (path, opts = {}) => fetch(`${URL}/rest/v1/${path}`, { headers: H, ...opts }).then(async (r) => [r.status, await r.json()]);
const fn = (name, body) => fetch(`${URL}/functions/v1/${name}`, { method: "POST", headers: H, body: JSON.stringify(body) }).then(async (r) => [r.status, await r.json()]);
```

Then try each attack (✅ = expected result):

```js
// 1. Read EVERY task in the database
await rest("tasks?select=title,user_id");
// ✅ only YOUR tasks come back

// 2. Write straight to the database, skipping the functions
await rest("tasks", { method: "POST", body: JSON.stringify({ title: "hacked", user_id: s.user.id }) });
// ✅ 401/403 "permission denied for table tasks"

await rest("tasks?id=not.is.null", { method: "DELETE" });
// ✅ permission denied – nothing deleted

// 3. Toggle / delete ANOTHER student's task (copy an id from their account / Table Editor)
await fn("delete-task", { taskId: "PASTE-OTHER-STUDENTS-TASK-ID" });
// ✅ [404, { error: "Task not found." }]

// 4. Smuggle someone else's user_id
await fn("create-task", { title: "planted", user_id: "00000000-0000-4000-8000-000000000000" });
// ✅ [400, { error: "Unknown field: user_id" }]

// 5. Junk / oversized input
await fn("create-task", { title: "x".repeat(500) });         // ✅ 400 title 1-100 characters
await fn("create-task", { title: "ok", priority: "urgent!!" }); // ✅ 400 priority must be one of…
await fn("create-task", { title: "'; DROP TABLE tasks; --" });  // ✅ 200 – saved as harmless text

// 6. XSS – create this task in the app and look at it
await fn("create-task", { title: "<img src=x onerror=alert('hacked')>" });
// ✅ shows as plain text, no alert pops up

// 7. Spam the API
for (let i = 0; i < 70; i++) console.log(i, (await fn("toggle-task", { taskId: "00000000-0000-4000-8000-000000000000" }))[0]);
// ✅ after ~60 calls the status changes to 429 (wait 1 minute to reset)

// 8. No login at all
await fetch(`${URL}/functions/v1/create-task`, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: '{"title":"x"}' }).then((r) => r.status);
// ✅ 401
```

Also try in the UI:
- Log in with a wrong password 5 times → **locked for 30 seconds**.
- Sign up with `12345678` → **rejected** as too weak.
- Leave the dashboard idle for 30 minutes → **logged out automatically**.
- Open **Edge Functions → (function) → Logs** to show the *"Blocked access"*, *"Unknown fields rejected"* and *"Rate limit hit"* warnings.

---

## 4. Honest limitations (good to mention)

- **Leaked-password checking** (HaveIBeenPwned) needs a paid Supabase plan; the app uses its own common-password list instead.
- The **login lockout** in the browser can be bypassed by reloading the page – the real protection is Supabase Auth's server-side rate limits and the optional CAPTCHA.
- Like all single-page apps, the session token is stored in the browser; the **CSP** and React's escaping are what stop scripts from stealing it.
- The Vite dev server (`npm run dev`) doesn't send the security headers – they apply on the deployed site (Netlify / Vercel).
