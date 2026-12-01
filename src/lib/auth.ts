import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Garante que há um usuário autenticado. Deve ser chamada em toda página,
 * Server Action ou rota que acesse dados do usuário.
 */
export async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  return {
    supabase,
    userId: data.claims.sub,
    email: data.claims.email ?? "",
  };
}
