"use server";

import { business } from "./business";

/** Whether somebody will read it. */
export type RequestAnswer = { sent: boolean };

const maxPhotoSize = 25_000_000;

/** What was sent, or undefined when something in it can't be right. */
function readRequest(form: FormData) {
  const get = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const [town, name, phone] = ["town", "name", "phone"].map(get);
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
  return { town, name, phone, photo: hasPhoto ? photo : undefined };
}

/**
 * Posts the form to REQUEST_URL, the address of any service that turns a form
 * into an email. Without one it fails in production, so the visitor sees the
 * number to ring. Thanking them and losing the message would be worse.
 */
export async function sendRequest(form: FormData): Promise<RequestAnswer> {
  const request = readRequest(form);
  if (!request) return { sent: false };

  const url = process.env.REQUEST_URL;
  if (!url) {
    if (process.env.NODE_ENV === "production") {
      console.error("A request wasn't sent, because REQUEST_URL isn't set.");
      return { sent: false };
    }
    const { photo, ...text } = request;
    console.info("A request, not sent anywhere:", {
      ...text,
      photo: photo && `${photo.name}, ${photo.size} bytes`,
    });
    return { sent: true };
  }

  const body = new FormData();
  for (const [key, value] of Object.entries(request)) {
    if (value) body.set(key, value);
  }
  try {
    const response = await fetch(url, {
      method: "POST",
      body,
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) return { sent: true };
    console.error(`A request wasn't sent: REQUEST_URL says ${response.status}`);
  } catch {
    console.error("A request wasn't sent: REQUEST_URL doesn't answer");
  }
  return { sent: false };
}
