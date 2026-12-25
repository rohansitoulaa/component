import Link from "next/link";
import { Pagination } from "./pagination";

/** On the server: `page` comes from the address, and so does everything else. */
export function OrderPages({
  page,
  total,
  search,
}: {
  page: number;
  total: number;
  search: string;
}) {
  return (
    <Pagination
      page={page}
      pages={Math.ceil(total / 25)}
      linkComponent={Link}
      getHref={(next) =>
        `/orders?${new URLSearchParams({ q: search, page: String(next) })}`
      }
    />
  );
}
