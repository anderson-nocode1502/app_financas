"use client";

import { PlusIcon } from "lucide-react";
import { TransactionDialog } from "@/components/transaction-dialog";
import { Button } from "@/components/ui/button";

export function NewTransactionButton() {
  return (
    <TransactionDialog
      trigger={
        <Button size="lg">
          <PlusIcon aria-hidden />
          Nova transação
        </Button>
      }
    />
  );
}
