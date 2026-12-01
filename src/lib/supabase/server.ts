import "server-only";
import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { getSupabaseEnv, NOT_CONFIGURED_MESSAGE } from "@/lib/env";

export async function createClient() {
  // O Supabase lê o relógio para validar a sessão: nada disso pode ser
  // executado durante a pré-renderização.
  await io();
  const cookieStore = await cookies();
  const env = getSupabaseEnv();
  if (!env) throw new Error(NOT_CONFIGURED_MESSAGE);

  return createServerClient(env.url, env.key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components não podem gravar cookies;
          // a renovação da sessão é feita em src/proxy.ts.
        }
      },
    },
  });
}
