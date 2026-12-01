"use client";

import { Loader2Icon } from "lucide-react";
import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { saveTransaction } from "@/app/(app)/transacoes/actions";
import { errorProps, FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import {
  CATEGORIES_BY_TYPE,
  TRANSACTION_TYPES,
  TYPE_LABELS,
  type TransactionType,
} from "@/lib/categories";
import { localToday } from "@/lib/dates";
import { centsToDecimalString, toCents } from "@/lib/money";
import type { Transaction } from "@/lib/types";
import type { FieldErrors } from "@/lib/validation";

/** Botão + janela para criar uma transação ou editar a que for informada. */
export function TransactionDialog({
  transaction,
  trigger,
}: {
  transaction?: Transaction;
  trigger: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {transaction ? "Editar transação" : "Nova transação"}
          </DialogTitle>
          <DialogDescription>Preencha todos os campos.</DialogDescription>
        </DialogHeader>
        {/* O conteúdo é desmontado ao fechar, então o formulário recomeça limpo */}
        <TransactionForm transaction={transaction} onSaved={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function TransactionForm({
  transaction,
  onSaved,
}: {
  transaction?: Transaction;
  onSaved: () => void;
}) {
  const [values, setValues] = useState(() => ({
    type: transaction?.type ?? ("despesa" as TransactionType),
    description: transaction?.description ?? "",
    amount: transaction ? centsToDecimalString(toCents(transaction.amount)) : "",
    date: transaction?.date ?? localToday(),
    category: (transaction?.category ?? "") as string,
  }));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<string>();
  const [pending, startTransition] = useTransition();

  const categories = CATEGORIES_BY_TYPE[values.type];

  function set(field: keyof typeof values, value: string) {
    setValues((v) => ({ ...v, [field]: value }));
  }

  function setType(type: TransactionType) {
    setValues((v) => ({
      ...v,
      type,
      category: (CATEGORIES_BY_TYPE[type] as readonly string[]).includes(v.category)
        ? v.category
        : "",
    }));
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      try {
        const result = await saveTransaction(transaction?.id ?? null, formData);
        if (!result) return; // houve redirecionamento (sessão expirada)
        if (result.ok) {
          toast.success(transaction ? "Transação atualizada." : "Transação criada.");
          onSaved();
        } else {
          setErrors(result.errors ?? {});
          setMessage(result.message);
        }
      } catch (error) {
        unstable_rethrow(error);
        setMessage("Falha de conexão. Tente novamente.");
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      {message && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {message}
        </p>
      )}

      <fieldset className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
        <legend className="sr-only">Tipo</legend>
        {TRANSACTION_TYPES.map((type) => (
          <label
            key={type}
            className="cursor-pointer rounded-md py-1.5 text-center text-sm font-medium text-muted-foreground has-checked:bg-background has-checked:text-foreground has-checked:shadow-sm has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input
              type="radio"
              name="type"
              value={type}
              checked={values.type === type}
              onChange={() => setType(type)}
              className="sr-only"
            />
            {TYPE_LABELS[type]}
          </label>
        ))}
      </fieldset>

      <FormField id="description" label="Descrição" error={errors.description}>
        <Input
          id="description"
          name="description"
          maxLength={120}
          placeholder="Ex.: Supermercado"
          value={values.description}
          onChange={(e) => set("description", e.target.value)}
          className="h-10"
          {...errorProps("description", errors.description)}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="amount" label="Valor (R$)" error={errors.amount}>
          <Input
            id="amount"
            name="amount"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0,00"
            value={values.amount}
            onChange={(e) => set("amount", e.target.value)}
            className="h-10"
            {...errorProps("amount", errors.amount)}
          />
        </FormField>
        <FormField id="date" label="Data" error={errors.date}>
          <Input
            id="date"
            name="date"
            type="date"
            value={values.date}
            onChange={(e) => set("date", e.target.value)}
            className="h-10"
            {...errorProps("date", errors.date)}
          />
        </FormField>
      </div>

      <FormField id="category" label="Categoria" error={errors.category}>
        <NativeSelect
          id="category"
          name="category"
          className="w-full [&>select]:h-10"
          value={values.category}
          onChange={(e) => set("category", e.target.value)}
          {...errorProps("category", errors.category)}
        >
          <NativeSelectOption value="" disabled>
            Selecione
          </NativeSelectOption>
          {categories.map((c) => (
            <NativeSelectOption key={c} value={c}>
              {c}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </FormField>

      <DialogFooter>
        <Button type="submit" size="lg" disabled={pending}>
          {pending && <Loader2Icon className="animate-spin" aria-hidden />}
          Salvar
        </Button>
      </DialogFooter>
    </form>
  );
}
