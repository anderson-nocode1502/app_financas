"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { fieldErrors, transactionSchema, type FieldErrors } from "@/lib/validation";

export type ActionResult =
  | { ok: true }
  | { ok: false; message?: string; errors?: FieldErrors };

const NOT_FOUND = "Transação não encontrada. Atualize a página.";

function revalidate() {
  revalidatePath("/dashboard");
  revalidatePath("/transacoes");
}

/** Cria (id = null) ou atualiza uma transação. */
export async function saveTransaction(
  id: string | null,
  formData: FormData,
): Promise<ActionResult> {
  const { supabase, userId } = await requireUser();

  const parsed = transactionSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };
  if (id !== null && !z.uuid().safeParse(id).success) {
    return { ok: false, message: NOT_FOUND };
  }

  const table = supabase.from("transactions");
  const { data, error } = await (id === null
    ? table.insert({ ...parsed.data, user_id: userId }).select("id")
    : table.update(parsed.data).eq("id", id).select("id"));

  if (error) {
    console.error("Erro ao salvar transação:", error);
    return { ok: false, message: "Não foi possível salvar. Tente novamente." };
  }
  // Update sem linhas afetadas: não existe ou pertence a outro usuário (RLS).
  if (data.length === 0) return { ok: false, message: NOT_FOUND };

  revalidate();
  return { ok: true };
}

export async function deleteTransaction(id: string): Promise<ActionResult> {
  const { supabase } = await requireUser();
  if (!z.uuid().safeParse(id).success) return { ok: false, message: NOT_FOUND };

  const { data, error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    console.error("Erro ao excluir transação:", error);
    return { ok: false, message: "Não foi possível excluir. Tente novamente." };
  }
  if (data.length === 0) return { ok: false, message: NOT_FOUND };

  revalidate();
  return { ok: true };
}
