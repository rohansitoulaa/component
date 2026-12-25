import { getButtonClass } from "@/library/button/button";
import { EmptyState } from "./empty-state";

export function NoInvoices({ customer }: { customer: string }) {
  return (
    <EmptyState
      framed
      headingLevel={2}
      title={`Write the first invoice for ${customer}`}
      description="Their address and tax number are filled in already."
      action={
        <a href="/invoices/new" className={getButtonClass()}>
          Write an invoice
        </a>
      }
    />
  );
}
