import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = { title: "Criar conta" };

export default function SignupPage() {
  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardHeader>
        <CardTitle className="text-xl">
          <h1>Criar conta</h1>
        </CardTitle>
        <CardDescription>Comece a organizar suas finanças hoje.</CardDescription>
      </CardHeader>
      <CardContent>
        <AuthForm mode="signup" />
        <p className="mt-4 text-center text-muted-foreground">
          Já tem conta?{" "}
          <Link href="/login" className="font-medium text-foreground underline underline-offset-4">
            Entrar
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
