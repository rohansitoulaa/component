import { NotFound } from "./not-found";

export default function NotFoundPage() {
  return (
    <NotFound
      title="This page blew off in the night."
      description="Or there’s a letter wrong in the address."
      places={[
        { label: "Something is dripping", href: "/leaks" },
        { label: "What a new roof costs", href: "/prices" },
        { label: "Where we work", href: "/towns" },
      ]}
      search={{ action: "/search", placeholder: "Skylight, moss" }}
      phoneText="Or ask Josie, she knows where everything is:"
      phone={{ label: "(541) 555-0142", href: "tel:+15415550142" }}
    />
  );
}
