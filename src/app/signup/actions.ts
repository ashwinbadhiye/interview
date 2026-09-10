"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export interface AuthState {
  error?: string;
  message?: string;
}

export async function signup(_state: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }
  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  let redirectTarget: string | null = null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({ email, password });

    if (error) {
      // Auth rejections (email already registered, weak password, etc.)
      // have a meaningful message from Supabase — safe to show as-is.
      return { error: error.message };
    }

    if (!data.session) {
      return { message: "Check your email to confirm your account before logging in." };
    }

    redirectTarget = "/dashboard";
  } catch (err) {
    // A network-level failure reaching Supabase (misconfigured URL, DNS,
    // outage) throws instead of returning a GoTrue error — surfaced as a
    // raw message like "fetch failed" otherwise, which leaks internals and
    // gives the user nothing actionable.
    console.error("signup: failed to reach auth provider:", err);
    return { error: "Couldn't reach the signup service right now. Please try again in a moment." };
  }

  redirect(redirectTarget);
}
