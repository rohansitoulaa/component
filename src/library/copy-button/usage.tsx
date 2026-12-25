import { CopyButton } from "./copy-button";

export function DiscountCode({ code }: { code: string }) {
  return (
    <p className="flex items-center gap-4">
      <code>{code}</code>
      <CopyButton value={code}>Copy code</CopyButton>
    </p>
  );
}
