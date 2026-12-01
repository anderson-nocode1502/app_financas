import type { NextRequest } from "next/server";
import { requireUser } from "@/lib/auth";
import { transactionsToCsv } from "@/lib/csv";
import { parseFilters } from "@/lib/filters";
import { fetchTransactions } from "@/lib/transactions";

/** Exporta em CSV as transações que atendem aos filtros da URL. */
export async function GET(request: NextRequest) {
  const { supabase } = await requireUser();
  const filters = parseFilters(Object.fromEntries(request.nextUrl.searchParams));
  const transactions = await fetchTransactions(supabase, filters);

  return new Response(transactionsToCsv(transactions), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="transacoes-${filters.month}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
