import { isCategory, type Category } from "./categories";
import { currentMonth, isValidMonth } from "./dates";

export type Filters = {
  month: string;
  category: Category | null;
  search: string;
};

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

/** Lê os filtros da URL, descartando valores inválidos. */
export function parseFilters(params: RawParams, now?: Date): Filters {
  const month = first(params.mes);
  const category = first(params.categoria);
  return {
    month: isValidMonth(month) ? month : currentMonth(now),
    category: isCategory(category) ? category : null,
    search: first(params.busca).trim().slice(0, 120),
  };
}

export function filtersToQuery({ month, category, search }: Filters): string {
  const params = new URLSearchParams({ mes: month });
  if (category) params.set("categoria", category);
  if (search) params.set("busca", search);
  return params.toString();
}

/**
 * Monta o padrão do ILIKE tratando o texto digitado literalmente.
 * O PostgREST converte "*" em "%" e não há como escapá-lo, por isso
 * ele vira "_" (um caractere qualquer).
 */
export function toSearchPattern(search: string): string {
  const escaped = search.replace(/[\\%_]/g, "\\$&").replace(/\*/g, "_");
  return `%${escaped}%`;
}
