import { WalletIcon } from "lucide-react";
import Link from "next/link";

export function Logo({ href = "/" }: { href?: "/" | "/dashboard" }) {
  return (
    <Link href={href} className="flex items-center gap-2 font-semibold">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <WalletIcon className="size-4" aria-hidden />
      </span>
      Meu Financeiro
    </Link>
  );
}
