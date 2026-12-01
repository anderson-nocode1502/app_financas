// Manter em sincronia com as constraints da migração SQL.
export const CATEGORIES = [
  "Alimentação",
  "Transporte",
  "Moradia",
  "Lazer",
  "Saúde",
  "Educação",
  "Salário",
  "Freelance",
  "Outros",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const TRANSACTION_TYPES = ["despesa", "receita"] as const;

export type TransactionType = (typeof TRANSACTION_TYPES)[number];

export const TYPE_LABELS: Record<TransactionType, string> = {
  despesa: "Despesa",
  receita: "Receita",
};

export const CATEGORIES_BY_TYPE: Record<TransactionType, readonly Category[]> = {
  despesa: [
    "Alimentação",
    "Transporte",
    "Moradia",
    "Lazer",
    "Saúde",
    "Educação",
    "Outros",
  ],
  receita: ["Salário", "Freelance", "Outros"],
};

/** Cor fixa por categoria (paleta validada para daltonismo). */
export const CATEGORY_COLORS: Record<Category, string> = {
  Alimentação: "#257de0",
  Transporte: "#f47230",
  Moradia: "#00b894",
  Lazer: "#f2a600",
  Saúde: "#ee7fac",
  Educação: "#008a17",
  Salário: "#6a4ce2",
  Freelance: "#ec4647",
  Outros: "#9a9a9a",
};

export function isCategory(value: unknown): value is Category {
  return (CATEGORIES as readonly unknown[]).includes(value);
}
