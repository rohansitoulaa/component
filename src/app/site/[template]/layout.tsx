import { frameScript } from "@/gallery/frame-styles";

/** Stays while the pages of a template change. */
export default function SiteLayout({
  children,
}: LayoutProps<"/site/[template]">) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: frameScript }} />
      {children}
    </>
  );
}
