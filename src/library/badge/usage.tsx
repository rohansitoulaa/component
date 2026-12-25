import { Badge } from "./badge";

type Invoice = { paidOn: string | null; daysLate: number };

export function InvoiceState({ paidOn, daysLate }: Invoice) {
  if (paidOn) return <Badge tone="success">Paid {paidOn}</Badge>;
  if (daysLate > 0) return <Badge tone="danger">{daysLate} days late</Badge>;
  return <Badge>Sent</Badge>;
}
