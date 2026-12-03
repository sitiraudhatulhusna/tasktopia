import { useCallback, useEffect, useState } from "react";
import { supabase } from "../supabase";
import { mapCourse, mapSession, mapTask } from "../lib/mappers";

const TABLES = {
  tasks: { map: mapTask, order: "created_at" },
  courses: { map: mapCourse, order: "created_at" },
  focus_sessions: { map: mapSession, order: "created_at" },
};

/**
 * Loads the signed-in student's rows and keeps them live with Supabase Realtime.
 * Every query filters by user_id, and Row Level Security only returns the
 * student's own rows anyway.
 */
export default function useUserData(uid) {
  const [rows, setRows] = useState({ tasks: [], courses: [], focus_sessions: [] });
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(
    async (table) => {
      const { data, error: err } = await supabase
        .from(table)
        .select("*")
        .eq("user_id", uid)
        .order(TABLES[table].order, { ascending: true });
      if (err) {
        console.error(`Loading ${table} failed:`, err);
        setError("We couldn't load your data. Please refresh the page.");
        return;
      }
      setRows((r) => ({ ...r, [table]: data.map(TABLES[table].map) }));
    },
    [uid]
  );

  /** Reload everything (also called after each change, as a backup to Realtime). */
  const reload = useCallback(() => Promise.all(Object.keys(TABLES).map(load)), [load]);

  useEffect(() => {
    if (!uid) return undefined;
    let cancelled = false;
    reload().then(() => !cancelled && setLoaded(true));

    // Realtime: whenever one of MY rows changes, refresh that table.
    const channel = supabase.channel(`tasktopia-${uid}`);
    Object.keys(TABLES).forEach((table) => {
      channel.on("postgres_changes", { event: "*", schema: "public", table, filter: `user_id=eq.${uid}` }, () => load(table));
    });
    channel.subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [uid, load, reload]);

  return {
    tasks: rows.tasks,
    courses: rows.courses,
    sessions: rows.focus_sessions,
    loading: !loaded,
    error,
    reload,
  };
}
