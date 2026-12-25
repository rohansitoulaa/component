import { CallBar } from "./call-bar";

export function AtTheThumb() {
  return (
    <CallBar
      call={{ label: "Call Josie", href: "tel:+15415550142" }}
      action={{ label: "Send a photo", href: "/send-a-photo" }}
    />
  );
}
