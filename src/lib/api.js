import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "../supabase";

/**
 * Every write goes through a Supabase Edge Function.
 * supabase.functions.invoke() automatically sends the logged-in student's
 * access token, so the server knows who is calling – we never send a user id.
 */
const call = (name) => async (body) => {
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (error) {
    let message = "Couldn't reach the server. Please try again in a moment.";
    if (error instanceof FunctionsHttpError) {
      try {
        const payload = await error.context.json();
        if (payload?.error) message = payload.error;
      } catch {
        /* response wasn't JSON */
      }
    }
    throw new Error(message);
  }
  return data;
};

// Tasks
export const createTask = call("create-task"); //   { title, description?, courseId?, category?, priority?, dueAt?, allDay?, subtasks? }
export const toggleTask = call("toggle-task"); //   { taskId }
export const editTask = call("edit-task"); //       { taskId, ...fields }
export const deleteTask = call("delete-task"); //   { taskId }

// Courses
export const createCourse = call("create-course"); // { name, code?, color? }
export const editCourse = call("edit-course"); //     { courseId, name?, code?, color? }
export const deleteCourse = call("delete-course"); // { courseId }

// Focus timer
export const logFocusSession = call("log-focus"); //  { minutes, taskId? }
