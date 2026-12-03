import { createClient } from "@supabase/supabase-js";

// Public project URL + PUBLISHABLE key (safe for the browser).
// Values come from .env.local – see .env.example.
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

/** False until .env.local is filled in – the login page shows a hint. */
export const isConfigured = Boolean(url && key && !url.includes("YOUR-PROJECT"));

export const supabase = createClient(url || "https://example.supabase.co", key || "missing-key", {
  auth: { persistSession: true, autoRefreshToken: true },
});
