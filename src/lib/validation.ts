import { z } from "zod";
import { CATEGORIES, CATEGORIES_BY_TYPE, TRANSACTION_TYPES } from "./categories";
import { isValidDate } from "./dates";
import { MAX_AMOUNT_CENTS, parseAmountToCents } from "./money";

export const transactionSchema = z
  .object({
    description: z
      .string()
      .trim()
      .min(1, "Informe uma descrição.")
      .max(120, "Use no máximo 120 caracteres."),
    amount: z.string().transform((value, ctx) => {
      const cents = parseAmountToCents(value);
      if (cents === null || cents <= 0 || cents > MAX_AMOUNT_CENTS) {
        ctx.addIssue({
          code: "custom",
          message: "Informe um valor maior que zero, como 1.234,56.",
        });
        return z.NEVER;
      }
      return cents / 100;
    }),
    date: z.string().refine(isValidDate, "Informe uma data válida."),
    type: z.enum(TRANSACTION_TYPES, "Escolha receita ou despesa."),
    category: z.enum(CATEGORIES, "Escolha uma categoria."),
  })
  .refine((t) => CATEGORIES_BY_TYPE[t.type].includes(t.category), {
    path: ["category"],
    message: "Essa categoria não vale para o tipo escolhido.",
  });

export const loginSchema = z.object({
  email: z.string().trim().pipe(z.email("Informe um e-mail válido.")),
  password: z.string().min(1, "Informe sua senha."),
});

export const signupSchema = z
  .object({
    email: z.string().trim().pipe(z.email("Informe um e-mail válido.")),
    password: z
      .string()
      .min(8, "A senha precisa ter pelo menos 8 caracteres.")
      .max(72, "A senha pode ter no máximo 72 caracteres."),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "As senhas não conferem.",
  });

export type FieldErrors = Partial<Record<string, string>>;

/** Primeira mensagem de erro de cada campo. */
export function fieldErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  return errors;
}
