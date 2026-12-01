import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "@/lib/env";

const PROTECTED_ROUTES = ["/dashboard", "/transacoes"];
const GUEST_ROUTES = ["/login", "/cadastro"];

function matches(pathname: string, routes: string[]) {
  return routes.some((r) => pathname === r || pathname.startsWith(`${r}/`));
}

/**
 * Renova a sessão do Supabase e faz o redirecionamento inicial das rotas.
 * A autorização de verdade acontece em requireUser() e no RLS do banco.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // Só navegações são redirecionadas; Server Actions (POST) validam por conta própria.
  const isNavigation = request.method === "GET" || request.method === "HEAD";
  const env = getSupabaseEnv();

  if (!env) {
    return isNavigation && matches(pathname, PROTECTED_ROUTES)
      ? NextResponse.redirect(new URL("/login", request.url))
      : NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(env.url, env.key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        for (const [key, value] of Object.entries(headers ?? {})) {
          response.headers.set(key, value);
        }
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const isLoggedIn = Boolean(data?.claims);

  let target: string | null = null;
  if (!isLoggedIn && matches(pathname, PROTECTED_ROUTES)) target = "/login";
  if (isLoggedIn && matches(pathname, GUEST_ROUTES)) target = "/dashboard";

  if (!target || !isNavigation) return response;

  // O redirecionamento precisa levar os cookies renovados.
  const redirect = NextResponse.redirect(new URL(target, request.url));
  for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
  return redirect;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
