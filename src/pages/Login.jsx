import { useEffect, useState } from "react";
import { supabase, isConfigured } from "../supabase";
import { authErrorMessage } from "../lib/errors";
import { useToast } from "../components/Toast";
import Logo from "../components/Logo";
import Marquee from "../components/Marquee";
import ThemeToggle from "../components/ThemeToggle";
import Captcha, { TURNSTILE_SITE_KEY } from "../components/Captcha";
import { PASSWORD_RULES, STRENGTH, passwordProblem, passwordScore } from "../lib/password";
import { StudyScene, Taskie, Flower, Sparkle, Star, Icon } from "../components/Doodles";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FEATURES = [
  { icon: Icon.book, title: "Courses & progress", text: "Group tasks by subject and watch each course's progress bar fill up.", tone: "bg-lav-50 text-lav-700" },
  { icon: Icon.board, title: "List or board", text: "See tasks by deadline, or drag them across To do, In progress and Done.", tone: "bg-blush-50 text-blush-700" },
  { icon: Icon.calendar, title: "Calendar view", text: "Every deadline on a month calendar, plus a timetable for each day.", tone: "bg-cloud-50 text-cloud-700" },
  { icon: Icon.timer, title: "Focus timer", text: "Built-in Pomodoro timer that tracks how long you study for each task.", tone: "bg-peach-50 text-peach-700" },
  { icon: Icon.checklist, title: "Subtasks", text: "Break big assignments into small steps so they feel less scary.", tone: "bg-mint-50 text-mint-700" },
  { icon: Icon.flame, title: "Streaks & badges", text: "Build a daily streak, hit your goal and unlock achievements.", tone: "bg-coral-50 text-coral-700" },
];

const STEPS = [
  { n: "01", title: "Add your courses", text: "Name them, pick a colour, done." },
  { n: "02", title: "Plant your tasks", text: "Assignments, labs, quizzes and exams – with due dates." },
  { n: "03", title: "Focus & bloom", text: "Use the timer, tick tasks off and watch your week grow." },
];

export default function Login() {
  const toast = useToast();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaReset, setCaptchaReset] = useState(0);
  // Slow down password guessing: after 5 failed logins, wait 30 seconds.
  const [failures, setFailures] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [clock, setClock] = useState(Date.now());
  const lockLeft = Math.max(0, Math.ceil((lockedUntil - clock) / 1000));

  useEffect(() => {
    if (!lockedUntil) return undefined;
    const id = setInterval(() => setClock(Date.now()), 500);
    return () => clearInterval(id);
  }, [lockedUntil]);

  const isRegister = mode === "register";
  const switchMode = (next) => {
    setMode(next);
    setError("");
    setNotice("");
    document.getElementById("auth")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const validate = () => {
    if (!EMAIL_RE.test(email.trim())) return "Please enter a valid email.";
    if (!password) return "Please enter your password.";
    if (password.length > 72) return "Password can be up to 72 characters.";
    if (isRegister) {
      const weak = passwordProblem(password);
      if (weak) return weak;
      if (name.trim().length > 40) return "Name can be up to 40 characters.";
      if (password !== confirm) return "Passwords don't match.";
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (lockLeft > 0) return;
    const problem = validate();
    if (problem) return setError(problem);
    if (TURNSTILE_SITE_KEY && !captchaToken) return setError("Please complete the security check.");
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (isRegister) {
        // When "Confirm email" is OFF, Supabase logs the student in straight away
        // and App.jsx shows the dashboard. When it's ON, they must confirm first.
        const { data, error: err } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { display_name: name.trim() }, captchaToken: captchaToken || undefined },
        });
        if (err) throw err;
        if (!data.session) {
          setNotice("Almost there! Check your inbox and click the confirmation link, then log in.");
          setMode("login");
          setBusy(false);
          return;
        }
        toast("Welcome to Tasktopia! 🌱");
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
          options: { captchaToken: captchaToken || undefined },
        });
        if (err) throw err;
        toast("Welcome back! 👋");
      }
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(false);
      setPassword("");
      setConfirm("");
      if (!isRegister) {
        const n = failures + 1;
        setFailures(n);
        if (n >= 5) {
          setLockedUntil(Date.now() + 30_000);
          setClock(Date.now());
          setFailures(0);
        }
      }
    } finally {
      setCaptchaReset((k) => k + 1); // CAPTCHA tokens are single-use
    }
  };

  return (
    <div className="min-h-screen bg-base-100">
      {/* ───────── NAV ───────── */}
      <header className="sticky top-0 z-30 border-b border-base-300/60 bg-base-100/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Logo compact />
          <nav className="flex items-center gap-1 text-sm font-semibold sm:gap-2">
            <a href="#features" className="btn btn-ghost btn-sm hidden rounded-full sm:inline-flex">Features</a>
            <a href="#how" className="btn btn-ghost btn-sm hidden rounded-full sm:inline-flex">How it works</a>
            <ThemeToggle />
            <button className="btn btn-ghost btn-sm rounded-full" onClick={() => switchMode("login")}>Log in</button>
            <button className="btn btn-primary btn-sm rounded-full" onClick={() => switchMode("register")}>Sign up free</button>
          </nav>
        </div>
      </header>

      {/* ───────── HERO ───────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-lav-50 via-base-100 to-base-100">
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-blush-100/60 blur-3xl" />
        <div className="absolute top-20 -right-20 h-80 w-80 rounded-full bg-lav-100 blur-3xl" />
        <Sparkle className="absolute top-24 left-[8%] hidden animate-twinkle sm:block" fill="#ffe3c2" />
        <Star className="absolute top-40 left-[46%] hidden animate-twinkle [animation-delay:1s] sm:block" size={20} fill="#ffd9e3" />
        <Flower className="absolute bottom-16 left-[4%] hidden animate-float md:block" size={34} petal="#e6dfff" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-20 px-4 pt-10 pb-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:pt-16 lg:pb-24">
          <div className="text-center lg:text-left">
            <span className="badge badge-lg gap-1.5 border-0 bg-base-100 font-semibold text-primary shadow-soft">
              ✨ Built for university students
            </span>
            <h1 className="mt-5 text-5xl leading-[1.05] font-semibold sm:text-6xl">
              Your semester,
              <br />
              <span className="bg-gradient-to-r from-lav-500 to-blush-400 bg-clip-text text-transparent">beautifully sorted.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-lg text-lg text-muted lg:mx-0">
              Plan assignments, labs and exams by course, see every deadline on one calendar, and stay focused with a built-in study timer.
            </p>
            <ul className="mx-auto mt-6 grid max-w-md gap-2 text-left text-sm font-medium lg:mx-0">
              {["All your deadlines in one cosy place", "Reminders for overdue and due-soon tasks", "Free, private – only you see your tasks"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-mint-100 text-mint-700"><Icon.check size={12} /></span>
                  {t}
                </li>
              ))}
            </ul>
            <div className="relative mx-auto mt-8 hidden max-w-md sm:block lg:mx-0">
              <StudyScene className="w-full max-w-sm" />
            </div>
          </div>

          {/* ───────── AUTH CARD ───────── */}
          <div id="auth" className="card-soft relative mx-auto w-full max-w-md animate-pop-in p-6 shadow-lift sm:p-8">
            <div className="absolute -top-11 left-1/2 -translate-x-1/2 animate-float">
              <Taskie size={70} mood={error ? "wow" : "happy"} />
            </div>
            <div role="tablist" className="tabs tabs-box mt-4 grid grid-cols-2 rounded-full bg-base-200 p-1">
              {[
                ["login", "Log in"],
                ["register", "Sign up"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={mode === id}
                  onClick={() => { setMode(id); setError(""); setNotice(""); }}
                  className={`tab rounded-full font-semibold ${mode === id ? "tab-active bg-base-100 text-primary shadow-soft" : "text-muted"}`}
                >
                  {label}
                </button>
              ))}
            </div>

            <h2 className="mt-6 text-2xl font-semibold">{isRegister ? "Create your account 🌱" : "Welcome back! 👋"}</h2>
            <p className="mt-1 text-sm text-muted">{isRegister ? "It takes less than a minute." : "Log in to see today's tasks."}</p>

            <form onSubmit={handleSubmit} noValidate className="mt-5 grid gap-3">
              {isRegister && (
                <label className="grid gap-1.5">
                  <span className="text-sm font-semibold">Name</span>
                  <input className="input w-full" value={name} onChange={(e) => setName(e.target.value)} placeholder="What should we call you?" maxLength={40} autoComplete="name" />
                </label>
              )}
              <label className="grid gap-1.5">
                <span className="text-sm font-semibold">Email</span>
                <input className="input w-full" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@student.upm.edu.my" autoComplete="email" required />
              </label>
              <label className="grid gap-1.5">
                <span className="text-sm font-semibold">Password</span>
                <span className="input w-full">
                  <input
                    type={showPw ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isRegister ? "8+ characters, letters & numbers" : "Your password"}
                    autoComplete={isRegister ? "new-password" : "current-password"}
                    maxLength={72}
                    required
                  />
                  <button type="button" className="btn btn-ghost btn-xs btn-circle text-muted" onClick={() => setShowPw((s) => !s)} aria-label={showPw ? "Hide password" : "Show password"}>
                    {showPw ? <Icon.eyeOff size={16} /> : <Icon.eye size={16} />}
                  </button>
                </span>
              </label>
              {isRegister && password && (
                <div className="-mt-1 grid gap-1.5" aria-live="polite">
                  <div className="flex items-center gap-2">
                    <progress className={`progress h-1.5 flex-1 ${STRENGTH[passwordScore(password)].cls}`} value={passwordScore(password)} max={4} aria-label="Password strength" />
                    <span className="w-16 text-right text-xs font-semibold text-muted">{STRENGTH[passwordScore(password)].label}</span>
                  </div>
                  <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
                    {PASSWORD_RULES.map((r) => (
                      <li key={r.id} className={r.test(password) ? "text-mint-700" : "text-muted"}>
                        {r.test(password) ? "✓" : "○"} {r.label}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {isRegister && (
                <label className="grid gap-1.5">
                  <span className="text-sm font-semibold">Confirm password</span>
                  <input className="input w-full" type={showPw ? "text" : "password"} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Type it again" autoComplete="new-password" required />
                </label>
              )}

              <Captcha onToken={setCaptchaToken} resetKey={captchaReset} />

              {error && <div role="alert" className="alert alert-error alert-soft text-sm">{error}</div>}
              {lockLeft > 0 && (
                <div role="alert" className="alert alert-warning alert-soft text-sm">
                  🔒 Too many failed attempts. Please wait {lockLeft}s before trying again.
                </div>
              )}
              {notice && <div role="status" className="alert alert-success alert-soft text-sm">📬 {notice}</div>}
              {!isConfigured && (
                <div role="alert" className="alert alert-warning alert-soft text-sm">
                  The app isn't connected to Supabase yet. Add your project URL and publishable key to .env.local, then restart.
                </div>
              )}

              <button className="btn btn-primary btn-block mt-2 h-12 rounded-full text-base shadow-soft" disabled={busy || lockLeft > 0}>
                {busy ? <span className="loading loading-dots loading-md" /> : lockLeft > 0 ? `Try again in ${lockLeft}s` : isRegister ? "Create account" : "Log in"}
              </button>
            </form>

            <p className="mt-4 text-center text-sm text-muted">
              {isRegister ? "Already have an account? " : "New to Tasktopia? "}
              <button type="button" className="link font-semibold text-primary" onClick={() => { setMode(isRegister ? "login" : "register"); setError(""); setNotice(""); }}>
                {isRegister ? "Log in" : "Sign up free"}
              </button>
            </p>
          </div>
        </div>
      </section>

      <Marquee items={["assignments", "lab reports", "quizzes", "final exams", "group projects", "focus sessions", "study streaks"]} />

      {/* ───────── FEATURES ───────── */}
      <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold tracking-wider text-primary uppercase">Everything you need</p>
          <h2 className="mt-2 text-4xl font-semibold">Less stress, more done</h2>
          <p className="mt-3 text-muted">Tasktopia keeps the whole semester in view, so nothing sneaks up on you.</p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <article key={f.title} className="card-soft p-6 transition hover:-translate-y-1.5 hover:shadow-lift">
              <span className={`grid h-12 w-12 place-items-center rounded-2xl ${f.tone}`}><f.icon size={22} /></span>
              <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{f.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ───────── HOW IT WORKS ───────── */}
      <section id="how" className="scroll-mt-20 bg-base-200 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold tracking-wider text-primary uppercase">Get started in minutes</p>
            <h2 className="mt-2 text-4xl font-semibold">Three steps to a calmer week</h2>
          </div>
          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.n} className="relative rounded-3xl bg-base-100 p-6 shadow-soft">
                <span className="font-display text-5xl font-semibold text-lav-100">{s.n}</span>
                <h3 className="mt-2 text-lg font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-muted">{s.text}</p>
                {i < 2 && <Icon.arrowRight className="absolute top-1/2 -right-4 hidden -translate-y-1/2 text-lav-400 md:block" />}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────── CTA ───────── */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-lav-500 via-lav-400 to-blush-400 p-8 text-center text-white shadow-lift sm:p-14">
          <div className="absolute -top-20 -right-16 h-64 w-64 rounded-full bg-white/10" />
          <div className="absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-white/10" />
          <Taskie size={80} className="relative mx-auto animate-float" />
          <h2 className="relative mt-4 text-3xl font-semibold sm:text-4xl">Ready to plant your first task?</h2>
          <p className="relative mx-auto mt-2 max-w-md text-white/85">Join free and get your semester under control today.</p>
          <button className="btn relative mt-6 rounded-full border-0 bg-white px-8 text-lav-500 hover:bg-white/90" onClick={() => switchMode("register")}>
            Create my account <Icon.arrowRight size={18} />
          </button>
        </div>
      </section>

      {/* ───────── FOOTER ───────── */}
      <footer className="border-t border-base-300">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:px-6">
          <Logo compact />
          <p>Made with 💜 for students · © {new Date().getFullYear()} Tasktopia</p>
        </div>
      </footer>
    </div>
  );
}
