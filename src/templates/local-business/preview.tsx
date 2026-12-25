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
import { DemoFonts } from "@/gallery/demo-fonts";
import { wrenlow } from "./demos/wrenlow";
import { headings, text } from "./demos/wrenlow-fonts";
import { business as thackle } from "./install/lib/business";
import type { Business } from "./install/lib/business-type";
import type { TemplatePreviewProps } from "@/registry/define-template";

/** Nothing leaves the browser. */
async function pretendToSend() {
  await new Promise((done) => setTimeout(done, 1000));
  return { sent: true };
}

/** The pages in Magpie, at the paths in meta.ts. */
export default function Preview({
  demo,
  path,
  base,
  now,
}: TemplatePreviewProps) {
  const isWrenlow = demo === "wrenlow";
  const business = { ...(isWrenlow ? wrenlow : thackle), base, now };
  return (
    <>
      {isWrenlow && <DemoFonts text={text} headings={headings} />}
      {/* A new business starts at the top, with an empty form. */}
      <Page key={demo} business={business} path={path} />
    </>
  );
}

function Page({ business, path }: { business: Business; path: string }) {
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
