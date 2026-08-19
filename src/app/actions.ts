"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  // Clears the client router cache so a previously-visited page (e.g. "/")
  // can't be served stale/cached after the auth state just changed.
  refresh();
  redirect("/login");
}
