import { Skeleton } from "./skeleton";

type Customer = { name: string; city: string; since: string };

/** What stands in until the real one is there. Only its length matters. */
const usual: Customer = {
  name: "Marit Solheim",
  city: "Bergen",
  since: "Customer since 2019",
};

export function CustomerHeader({ customer }: { customer?: Customer }) {
  const loading = !customer;
  const { name, city, since } = customer ?? usual;

  return (
    <header aria-busy={loading}>
      <h1 className="text-2xl font-semibold">
        <Skeleton loading={loading} label="Getting the customer">
          {name}
        </Skeleton>
      </h1>
      <p className="text-muted-foreground">
        <Skeleton loading={loading}>
          {city}, {since}
        </Skeleton>
      </p>
    </header>
  );
}
