"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export interface AuthState {
  error?: string;
}

export async function login(_state: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  let redirectTarget: string;
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      // Auth rejections (wrong password, unconfirmed email, etc.) have a
      // meaningful message from Supabase — safe to show as-is.
      return { error: error.message };
    }

    redirectTarget = "/dashboard";
  } catch (err) {
    // A network-level failure reaching Supabase (misconfigured URL, DNS,
    // outage) throws instead of returning a GoTrue error — surfaced here as
    // a raw message like "fetch failed" otherwise, which leaks internals
    // and gives the user nothing actionable.
    console.error("login: failed to reach auth provider:", err);
    return { error: "Couldn't reach the login service right now. Please try again in a moment." };
  }

  redirect(redirectTarget);
}
