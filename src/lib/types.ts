import type { Category, TransactionType } from "./categories";

export type Transaction = {
  id: string;
  description: string;
  amount: number;
  /** Data no formato AAAA-MM-DD */
  date: string;
  type: TransactionType;
  category: Category;
};
