import { NoticeBar } from "./notice-bar";

export function Notice() {
  return (
    <NoticeBar link={{ label: "What’s on the shelf", href: "/shop" }}>
      Order before noon and it’s in today’s van.
    </NoticeBar>
  );
}
