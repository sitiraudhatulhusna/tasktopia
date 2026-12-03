import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { mapUser } from "./lib/mappers";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import { Taskie } from "./components/Doodles";

/**
 * App decides which page to show based on Supabase Auth:
 *   checking session → loading screen
 *   no user          → <Login />
 *   signed-in user   → <Dashboard user={user} />
 */
export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(mapUser(data.session?.user));
      setLoading(false);
    });
    // Fires on login, logout, token refresh and profile updates
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(mapUser(session?.user));
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="grid min-h-screen place-content-center justify-items-center gap-3 bg-gradient-to-b from-lav-50 to-base-100" role="status" aria-live="polite">
        <Taskie size={96} className="animate-float" />
        <p className="font-display text-xl font-semibold">Getting your day ready…</p>
        <span className="loading loading-dots loading-md text-primary" />
      </div>
    );
  }

  return user ? <Dashboard key={user.uid} user={user} /> : <Login />;
}
