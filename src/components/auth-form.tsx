"use client";

import { Loader2Icon } from "lucide-react";
import { useActionState } from "react";
import { login, signup, type AuthState } from "@/app/(auth)/actions";
import { errorProps, FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const isSignup = mode === "signup";
  const [state, action, pending] = useActionState<AuthState, FormData>(
    isSignup ? signup : login,
    {},
  );

  if (state.success) {
    return (
      <p role="status" className="rounded-lg bg-muted p-4 text-sm">
        {state.success}
      </p>
    );
  }

  return (
    <form action={action} className="grid gap-4" noValidate>
      {state.message && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {state.message}
        </p>
      )}

      <FormField id="email" label="E-mail" error={state.errors?.email}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="voce@exemplo.com"
          defaultValue={state.email}
          className="h-10"
          required
          {...errorProps("email", state.errors?.email)}
        />
      </FormField>

      <FormField id="password" label="Senha" error={state.errors?.password}>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete={isSignup ? "new-password" : "current-password"}
          placeholder={isSignup ? "Pelo menos 8 caracteres" : undefined}
          className="h-10"
          required
          {...errorProps("password", state.errors?.password)}
        />
      </FormField>

      {isSignup && (
        <FormField
          id="confirmPassword"
          label="Confirme a senha"
          error={state.errors?.confirmPassword}
        >
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            className="h-10"
            required
            {...errorProps("confirmPassword", state.errors?.confirmPassword)}
          />
        </FormField>
      )}

      <Button type="submit" className="h-10" disabled={pending}>
        {pending && <Loader2Icon className="animate-spin" aria-hidden />}
        {isSignup ? "Criar conta" : "Entrar"}
      </Button>
    </form>
  );
}
