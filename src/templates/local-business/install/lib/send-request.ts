"use server";

import { getAbout } from "./request-href";
import { business } from "./business";
import { postForm, type RequestAnswer } from "@/templates/shared/lib/post-form";
import { isTrapped } from "@/templates/shared/lib/trap";

const maxPhotoSize = 25_000_000;

/** What was sent, or undefined when something in it can't be right. */
function readRequest(form: FormData) {
  const get = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const [town, name, phone] = ["town", "name", "phone"].map(get);
  const service = business.services.find(({ slug }) => slug === get("about"));
  const photo = form.get("photo");
  const hasPhoto = photo instanceof File && photo.size > 0;

  const isKnown =
    town === "elsewhere" ||
    business.area.places.some((place) => place.name === town);
  const digits = phone.replace(/\D/g, "").length;
  if (!isKnown || !name || name.length > 200) return;
  if (digits < 7 || phone.length > 40) return;
  if (
    hasPhoto &&
    (!photo.type.startsWith("image/") || photo.size > maxPhotoSize)
  ) {
    return;
  }
  return {
    town,
    name,
    phone,
    about: service && getAbout(service),
    photo: hasPhoto ? photo : undefined,
  };
}

/** Checks the form again, because anybody can send one, and posts it. */
export async function sendRequest(form: FormData): Promise<RequestAnswer> {
  if (isTrapped(form)) {
    console.info(
      "A request wasn't sent. The hidden field was filled in, probably by a bot.",
    );
    return { sent: false };
  }
  const request = readRequest(form);
  return request ? postForm(request) : { sent: false };
}
