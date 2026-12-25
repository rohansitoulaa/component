import Link from "next/link";
import { focusRing } from "@/gallery/styles";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-4 text-center">
      <h1 className="text-4xl font-bold tracking-tight">Page not found</h1>
      <Link
        href="/"
        className={`rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground ${focusRing}`}
      >
        All components
      </Link>
    </main>
  );
}
