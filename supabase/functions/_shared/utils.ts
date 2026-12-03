/**
 * Shared helpers for all Tasktopia Edge Functions.
 *
 * Every write in the app goes through an Edge Function. The functions use the
 * project's SECRET key, which BYPASSES Row Level Security, so each one checks
 * for itself:
 *
 *   1. Authentication   → a valid user access token (requireUser)
 *   2. Input validation → only known fields, type, length, allowed values, ranges
 *   3. Ownership        → the row's user_id === the caller's id (getOwned)
 *   + rate limiting (60 calls / minute / student), 16 KB body limit,
 *     optional website allow-list (ALLOWED_ORIGINS)
 *
 * The user id always comes from the verified token – never from the request body.
 */
import { createClient } from "npm:@supabase/supabase-js@2";

/* ───────────────────────── CORS (browser calls) ───────────────────────── */

/**
 * Optional allow-list of websites that may call the functions, e.g.
 *   npx supabase secrets set ALLOWED_ORIGINS=http://localhost:5173,https://tasktopia.netlify.app
 * When it isn't set, any origin is allowed (fine for development).
 */
const ALLOWED_ORIGINS = (Deno.env.get("ALLOWED_ORIGINS") ?? "")
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean);

function corsFor(req: Request): Record<string, string> {
  const origin = req.headers.get("Origin") ?? "";
  const allow = ALLOWED_ORIGINS.length === 0 ? "*" : ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type, x-retry-count, traceparent, tracestate, baggage",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-store",
  };
}

function originAllowed(req: Request): boolean {
  const origin = req.headers.get("Origin");
  return ALLOWED_ORIGINS.length === 0 || !origin || ALLOWED_ORIGINS.includes(origin);
}

/* ───────────────────────── admin client (server only) ───────────────────────── */

function secretKey(): string {
  // New projects: SUPABASE_SECRET_KEYS is a JSON object of named secret keys.
  const keys = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (keys) {
    try {
      const parsed = JSON.parse(keys) as Record<string, string>;
      const key = parsed.default ?? Object.values(parsed)[0];
      if (key) return key;
    } catch {
      /* fall through to the legacy key */
    }
  }
  // Older projects: the legacy service_role key.
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy) return legacy;
  throw new Error("No secret key available to the Edge Function.");
}

export const admin = createClient(Deno.env.get("SUPABASE_URL")!, secretKey(), {
  auth: { persistSession: false, autoRefreshToken: false },
});

/* ───────────────────────── errors ───────────────────────── */

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
const invalid = (msg: string): never => {
  throw new HttpError(400, msg);
};

/* ───────────────────────── 1. authentication ───────────────────────── */

/** Verify the caller's access token with Supabase Auth and return their user id. */
export async function requireUser(req: Request): Promise<string> {
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!token) throw new HttpError(401, "Please log in first.");
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data?.user) throw new HttpError(401, "Please log in first.");
  return data.user.id;
}

/* ───────────────────────── rate limiting ───────────────────────── */

const RATE_WINDOW_MS = 60_000; // 1 minute
const RATE_MAX = 60; //            max function calls per student per minute

/** Stops scripts from spamming the API: each student gets 60 calls a minute. */
async function rateLimit(userId: string, fn: string) {
  const since = new Date(Date.now() - RATE_WINDOW_MS).toISOString();
  const { count, error } = await admin
    .from("api_requests")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", since);
  if (error) throw error;
  if ((count ?? 0) >= RATE_MAX) {
    console.warn("Rate limit hit", { userId, fn });
    throw new HttpError(429, "Too many requests – please slow down and try again in a minute.");
  }
  const { error: insertError } = await admin.from("api_requests").insert({ user_id: userId, fn });
  if (insertError) throw insertError;
  // Keep the log small: now and then, remove this student's entries older than an hour
  if (Math.random() < 0.1) {
    await admin.from("api_requests").delete().eq("user_id", userId).lt("created_at", new Date(Date.now() - 3_600_000).toISOString());
  }
}

/* ───────────────────────── request wrapper ───────────────────────── */

type Body = Record<string, unknown>;
const MAX_BODY_BYTES = 16_000;

/**
 * Handles CORS, auth, rate limiting, body size, unknown fields and error
 * responses for one function. `allowed` lists the only body fields accepted –
 * anything else (e.g. a sneaky "user_id") is rejected.
 */
export function handle(name: string, allowed: string[], fn: (body: Body, userId: string) => Promise<unknown>) {
  Deno.serve(async (req) => {
    const cors = corsFor(req);
    if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
    try {
      if (!originAllowed(req)) throw new HttpError(403, "This website is not allowed to call the API.");
      if (req.method !== "POST") throw new HttpError(405, "Use POST.");

      const userId = await requireUser(req);
      await rateLimit(userId, name);

      const raw = await req.text();
      if (raw.length > MAX_BODY_BYTES) throw new HttpError(413, "Request is too large.");
      let body: unknown;
      try {
        body = JSON.parse(raw);
      } catch {
        throw new HttpError(400, "Request body must be JSON.");
      }
      if (!body || typeof body !== "object" || Array.isArray(body)) invalid("Request body must be an object.");

      const unknown = Object.keys(body as Body).filter((k) => !allowed.includes(k));
      if (unknown.length) {
        console.warn("Unknown fields rejected", { fn: name, userId, unknown });
        invalid(`Unknown field: ${unknown.join(", ")}`);
      }

      const result = await fn(body as Body, userId);
      return Response.json(result, { headers: cors });
    } catch (err) {
      if (err instanceof HttpError) {
        return Response.json({ error: err.message }, { status: err.status, headers: cors });
      }
      console.error(err);
      return Response.json({ error: "Something went wrong on the server." }, { status: 500, headers: cors });
    }
  });
}

/* ───────────────────────── 2. validation ───────────────────────── */

export const LIMITS = {
  title: 100,
  description: 500,
  courseName: 40,
  courseCode: 12,
  subtaskText: 80,
  subtasks: 15,
  tasksPerUser: 300,
  coursesPerUser: 20,
  focusMinutes: 180,
};
export const PRIORITIES = ["low", "medium", "high"];
export const CATEGORIES = ["assignment", "exam", "quiz", "lab", "project", "personal"];
export const STATUSES = ["todo", "doing", "done"];
export const COLORS = ["lav", "blush", "peach", "mint", "cloud", "lemon", "coral", "teal"];
const MIN_DUE = Date.UTC(2000, 0, 1);
const MAX_DUE = Date.UTC(2100, 0, 1);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function cleanText(value: unknown, label: string, opts: { min?: number; max: number }): string {
  const min = opts.min ?? 1;
  if (typeof value !== "string") invalid(`${label} must be text.`);
  const clean = (value as string).replace(/[ \t]+/g, " ").trim();
  if (clean.length < min || clean.length > opts.max) {
    invalid(min > 0 ? `${label} must contain ${min}-${opts.max} characters.` : `${label} can be up to ${opts.max} characters.`);
  }
  return clean;
}

export function oneOf(value: unknown, list: string[], label: string): string {
  if (typeof value !== "string" || !list.includes(value)) invalid(`${label} must be one of: ${list.join(", ")}.`);
  return value as string;
}

export function validateId(value: unknown, label = "ID"): string {
  if (typeof value !== "string" || !UUID_RE.test(value)) invalid(`Invalid ${label}.`);
  return value as string;
}

/** dueAt arrives as milliseconds since epoch, or null for "no deadline". Returns ISO text. */
export function validateDue(value: unknown): string | null {
  if (value === null) return null;
  if (typeof value !== "number" || !Number.isFinite(value) || value < MIN_DUE || value > MAX_DUE) {
    invalid("Due date is not valid.");
  }
  return new Date(Math.round(value as number)).toISOString();
}

export function validateSubtasks(value: unknown) {
  if (!Array.isArray(value)) invalid("Subtasks must be a list.");
  const list = value as unknown[];
  if (list.length > LIMITS.subtasks) invalid(`A task can have up to ${LIMITS.subtasks} subtasks.`);
  const seen = new Set<string>();
  return list.map((s) => {
    if (!s || typeof s !== "object") invalid("Invalid subtask.");
    const item = s as Record<string, unknown>;
    if (typeof item.id !== "string" || !/^[a-z0-9]{1,24}$/i.test(item.id) || seen.has(item.id)) {
      invalid("Invalid subtask ID.");
    }
    seen.add(item.id as string);
    return {
      id: item.id as string,
      text: cleanText(item.text, "Subtask", { max: LIMITS.subtaskText }),
      done: item.done === true,
    };
  });
}

/* ───────────────────────── 3. ownership ───────────────────────── */

/** Load a row and confirm it belongs to the caller. */
export async function getOwned(table: string, id: string, userId: string, label: string) {
  const { data, error } = await admin.from(table).select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  // "not found" (not "forbidden") so other students' IDs are not revealed
  if (!data || data.user_id !== userId) {
    console.warn("Blocked access", { table, id, caller: userId });
    throw new HttpError(404, `${label} not found.`);
  }
  return data as Record<string, unknown>;
}

/** courseId is optional; when given it must be one of the caller's courses. */
export async function validateCourse(courseId: unknown, userId: string): Promise<string | null> {
  if (courseId === null || courseId === undefined || courseId === "") return null;
  const id = validateId(courseId, "course");
  await getOwned("courses", id, userId, "Course");
  return id;
}

export async function countOwned(table: string, userId: string): Promise<number> {
  const { count, error } = await admin.from(table).select("id", { count: "exact", head: true }).eq("user_id", userId);
  if (error) throw error;
  return count ?? 0;
}

/** status and completed always move together. */
export function statusFields(status: string) {
  const done = status === "done";
  return { status, completed: done, completed_at: done ? new Date().toISOString() : null };
}

export const now = () => new Date().toISOString();
