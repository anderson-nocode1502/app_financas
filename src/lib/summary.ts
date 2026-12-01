import { CATEGORIES, type Category, type TransactionType } from "./categories";
import { toCents } from "./money";
import type { Transaction } from "./types";

export type Summary = {
  incomeCents: number;
  expenseCents: number;
  balanceCents: number;
};

export type CategoryTotal = {
  category: Category;
  cents: number;
  /** Participação no total do tipo, de 0 a 1 */
  share: number;
};

export function summarize(transactions: Transaction[]): Summary {
  let incomeCents = 0;
  let expenseCents = 0;
  for (const t of transactions) {
    if (t.type === "receita") incomeCents += toCents(t.amount);
    else expenseCents += toCents(t.amount);
  }
  return { incomeCents, expenseCents, balanceCents: incomeCents - expenseCents };
}

/** Totais por categoria, na ordem fixa das categorias. */
export function totalsByCategory(
  transactions: Transaction[],
  type: TransactionType,
): CategoryTotal[] {
  const totals = new Map<Category, number>();
  let total = 0;
  for (const t of transactions) {
    if (t.type !== type) continue;
    const cents = toCents(t.amount);
    totals.set(t.category, (totals.get(t.category) ?? 0) + cents);
    total += cents;
  }
  return CATEGORIES.filter((c) => totals.has(c)).map((category) => {
    const cents = totals.get(category)!;
    return { category, cents, share: cents / total };
  });
}
