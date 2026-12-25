"use client";

import { AboutPage } from "./install/components/site/about-page";
import { ContactPage } from "./install/components/site/contact-page";
import { HomePage } from "./install/components/site/home-page";
import { NotFoundPage } from "./install/components/site/not-found-page";
import {
  getServicePages,
  ServicePage,
} from "./install/components/site/service-page";
import { ServicesPage } from "./install/components/site/services-page";
import { business as thackle } from "./install/lib/business";
import type { TemplatePreviewProps } from "@/registry/define-template";

/** Nothing leaves the browser. */
async function pretendToSend() {
  await new Promise((done) => setTimeout(done, 1000));
  return { sent: true };
}

/** The pages in Magpie, at the paths in meta.ts. */
export default function Preview({ path, base, now }: TemplatePreviewProps) {
  const business = { ...thackle, base, now };
  const { reviews } = business;
  if (path === "/") {
    return <HomePage business={business} demoReviews={reviews} />;
  }
  if (path === "/services") return <ServicesPage business={business} />;
  if (path === "/about") return <AboutPage business={business} />;
  if (path === "/contact") {
    return <ContactPage business={business} onSend={pretendToSend} />;
  }
  const service = getServicePages(business).find(
    ({ slug }) => path === `/services/${slug}`,
  );
  if (!service) return <NotFoundPage business={business} />;
  return (
    <ServicePage business={business} service={service} demoReviews={reviews} />
  );
}
