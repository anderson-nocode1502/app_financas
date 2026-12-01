import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = { title: "Entrar" };

async function ConfirmationError({
  searchParams,
}: Pick<PageProps<"/login">, "searchParams">) {
  const { erro } = await searchParams;
  if (erro !== "confirmacao") return null;
  return (
    <p role="alert" className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
      O link de confirmação é inválido ou expirou. Tente entrar com sua conta.
    </p>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardHeader>
        <CardTitle className="text-xl">
          <h1>Entrar</h1>
        </CardTitle>
        <CardDescription>Acesse sua conta para ver suas finanças.</CardDescription>
      </CardHeader>
      <CardContent>
        <Suspense>
          <ConfirmationError searchParams={searchParams} />
        </Suspense>
        <AuthForm mode="login" />
        <p className="mt-4 text-center text-muted-foreground">
          Ainda não tem conta?{" "}
          <Link href="/cadastro" className="font-medium text-foreground underline underline-offset-4">
            Cadastre-se
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
