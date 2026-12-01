"use server";

import type { AuthError } from "@supabase/supabase-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSupabaseEnv, NOT_CONFIGURED_MESSAGE } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import {
  fieldErrors,
  loginSchema,
  signupSchema,
  type FieldErrors,
} from "@/lib/validation";

export type AuthState = {
  errors?: FieldErrors;
  message?: string;
  success?: string;
  email?: string;
};

const ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: "E-mail ou senha incorretos.",
  email_not_confirmed: "Confirme seu e-mail antes de entrar.",
  user_already_exists: "Já existe uma conta com esse e-mail.",
  weak_password: "Senha muito fraca. Escolha uma senha mais forte.",
  signup_disabled: "O cadastro de novas contas está desativado.",
  over_email_send_rate_limit:
    "Muitos e-mails enviados. Aguarde alguns minutos e tente novamente.",
  over_request_rate_limit: "Muitas tentativas. Aguarde um pouco e tente novamente.",
};

function translate(error: AuthError): string {
  const known = error.code ? ERROR_MESSAGES[error.code] : undefined;
  if (known) return known;
  console.error("Erro de autenticação:", error);
  return "Não foi possível concluir. Tente novamente.";
}

export async function login(_: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "");
  const parsed = loginSchema.safeParse({
    email,
    password: formData.get("password") ?? "",
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error), email };
  if (!getSupabaseEnv()) return { message: NOT_CONFIGURED_MESSAGE, email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { message: translate(error), email };

  redirect("/dashboard");
}

export async function signup(_: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "");
  const parsed = signupSchema.safeParse({
    email,
    password: formData.get("password") ?? "",
    confirmPassword: formData.get("confirmPassword") ?? "",
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error), email };
  if (!getSupabaseEnv()) return { message: NOT_CONFIGURED_MESSAGE, email };

  const supabase = await createClient();
  // O Supabase só aceita URLs que estejam na lista de redirecionamentos do projeto.
  const origin = (await headers()).get("origin");
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: origin ? { emailRedirectTo: `${origin}/auth/callback` } : undefined,
  });
  if (error) return { message: translate(error), email };

  // Sem sessão = o projeto exige confirmação por e-mail.
  if (!data.session) {
    return {
      success:
        "Quase lá! Enviamos um link de confirmação para o seu e-mail. " +
        "Se você já tem uma conta, é só entrar.",
    };
  }

  redirect("/dashboard");
}

export async function logout() {
  if (getSupabaseEnv()) {
    const supabase = await createClient();
    await supabase.auth.signOut({ scope: "local" });
  }
  redirect("/login");
}
