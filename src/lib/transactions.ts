import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { monthRange } from "./dates";
import { toSearchPattern, type Filters } from "./filters";
import type { Transaction } from "./types";

const PAGE_SIZE = 1000;

/**
 * Busca todas as transações que atendem aos filtros. Pagina o resultado porque
 * a API do Supabase limita a quantidade de linhas por requisição — sem isso,
 * totais e CSV ficariam incompletos em meses muito movimentados.
 * O isolamento entre usuários é garantido pelo Row Level Security.
 */
export async function fetchTransactions(
  supabase: SupabaseClient,
  { month, category, search }: Filters,
): Promise<Transaction[]> {
  const { start, end } = monthRange(month);
  const rows: Transaction[] = [];

  for (;;) {
    let query = supabase
      .from("transactions")
      .select("id, description, amount, date, type, category", { count: "exact" })
      .gte("date", start)
      .lt("date", end);
    if (category) query = query.eq("category", category);
    if (search) query = query.ilike("description", toSearchPattern(search));

    const { data, error, count } = await query
      .order("date", { ascending: false })
      .order("created_at", { ascending: false })
      .order("id")
      .range(rows.length, rows.length + PAGE_SIZE - 1);

    if (error) {
      console.error("Erro ao buscar transações:", error);
      throw new Error("Não foi possível carregar as transações.");
    }

    rows.push(...(data as Transaction[]));
    if (data.length === 0 || rows.length >= (count ?? 0)) return rows;
  }
}
