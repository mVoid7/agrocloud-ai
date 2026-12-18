import { cookies } from "next/headers";
import { createServerSupabaseClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/config";
import { DEMO_USER_ID, readDemoDb } from "./demo-store";

export const DEMO_COOKIE_NAME = "agrocloud_demo_session";

export interface SessionContext {
  authenticated: boolean;
  isDemo: boolean;
  userId: string | null;
  email: string | null;
}

export async function getSessionContext(): Promise<SessionContext> {
  const cookieStore = await cookies();
  const hasDemoCookie = cookieStore.get(DEMO_COOKIE_NAME)?.value === "1";

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        return {
          authenticated: true,
          isDemo: false,
          userId: user.id,
          email: user.email ?? null,
        };
      }
    }
  }

  if (hasDemoCookie) {
    const db = readDemoDb();
    return {
      authenticated: true,
      isDemo: true,
      userId: DEMO_USER_ID,
      email: db.profile.email,
    };
  }

  return {
    authenticated: false,
    isDemo: false,
    userId: null,
    email: null,
  };
}
