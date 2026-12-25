import { notFound } from "next/navigation";
import {
  getServicePages,
  ServicePage,
} from "../../../components/site/service-page";
import { business } from "../../../lib/business";
import { getServiceData, toJsonLd } from "@/templates/shared/lib/launch";
import { formatPrice, getMetadata } from "@/templates/shared/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getServicePages(business).map(({ slug }) => ({ slug }));
}

async function findService(params: Props["params"]) {
  const { slug } = await params;
  const service = getServicePages(business).find(
    (service) => service.slug === slug,
  );
  return service ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const { slug, page, price } = await findService(params);
  const cost = formatPrice(business, price).replace(/^From/, "from");
  return getMetadata(business, {
    path: `/services/${slug}`,
    title: `${page.title}, ${cost} | ${business.name}`,
    description: page.description,
  });
}

export default async function Page({ params }: Props) {
  const service = await findService(params);
  const data = getServiceData(business, {
    name: service.name,
    description: service.summary,
    path: `/services/${service.slug}`,
    towns: business.area.places.map(({ name }) => name),
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(data) }}
      />
      <ServicePage business={business} service={service} />
    </>
  );
}
