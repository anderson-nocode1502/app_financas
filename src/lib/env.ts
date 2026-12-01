// As referências a process.env precisam ser literais para o Next substituí-las.
export function getSupabaseEnv(): { url: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && key ? { url, key } : null;
}

export const NOT_CONFIGURED_MESSAGE =
  "O Supabase ainda não foi configurado. Siga o passo a passo do README.";
