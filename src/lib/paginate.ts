export const PAGE_SIZE = 50;

/** Recorta a página pedida na URL, ajustando números inválidos. */
export function paginate<T>(list: T[], requested: string | string[] | undefined) {
  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const number = Number(requested);
  const page = Number.isInteger(number) && number > 0 ? Math.min(number, totalPages) : 1;
  return {
    items: list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    page,
    totalPages,
  };
}
