"use client";

import { Loader2Icon, PencilIcon, Trash2Icon } from "lucide-react";
import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { deleteTransaction } from "@/app/(app)/transacoes/actions";
import { TransactionDialog } from "@/components/transaction-dialog";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { Transaction } from "@/lib/types";

export function TransactionActions({ transaction }: { transaction: Transaction }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function remove() {
    startTransition(async () => {
      try {
        const result = await deleteTransaction(transaction.id);
        if (!result) return; // houve redirecionamento (sessão expirada)
        if (result.ok) toast.success("Transação excluída.");
        else toast.error(result.message);
        setOpen(false);
      } catch (error) {
        unstable_rethrow(error);
        toast.error("Falha de conexão. Tente novamente.");
      }
    });
  }

  return (
    <div className="flex justify-end gap-1">
      <TransactionDialog
        transaction={transaction}
        trigger={
          <Button variant="ghost" size="icon-lg" aria-label={`Editar ${transaction.description}`}>
            <PencilIcon aria-hidden />
          </Button>
        }
      />
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger asChild>
          <Button variant="ghost" size="icon-lg" aria-label={`Excluir ${transaction.description}`}>
            <Trash2Icon aria-hidden />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir transação?</AlertDialogTitle>
            <AlertDialogDescription className="break-words">
              “{transaction.description}” será excluída. Não é possível desfazer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
            <Button variant="destructive" onClick={remove} disabled={pending}>
              {pending && <Loader2Icon className="animate-spin" aria-hidden />}
              Excluir
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
