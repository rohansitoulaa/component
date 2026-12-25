import { ContactPage } from "../../components/site/contact-page";
import { business } from "../../lib/business";
import { sendRequest } from "../../lib/send-request";
import { getMetadata } from "@/templates/shared/lib/site";

const { metaTitle, metaDescription } = business.copy.contact;

export const metadata = getMetadata(business, {
  path: "/contact",
  title: `${metaTitle} | ${business.name}`,
  description: metaDescription,
});

export default function Page() {
  return (
    <ContactPage
      business={business}
      onSend={sendRequest}
      action="/contact/send"
    />
  );
}
