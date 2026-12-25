import type { Metadata } from "next";
import { getLibraries } from "@/gallery/icons/first-view";
import { focusRing } from "@/gallery/styles";
import { getNotices, licenceTexts, type Notice } from "@/icons/licences";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Icon licences" };

const linkClass = cn(
  "rounded-sm underline decoration-input underline-offset-3 transition-colors hover:text-foreground",
  focusRing,
);

/** Every notice that the styles of a library need, each once. */
function getAllNotices(library: string, styles: { id: string }[]) {
  const notices = styles.flatMap(({ id }) => getNotices(library, id));
  return [...new Map(notices.map((notice) => [notice.work, notice])).values()];
}

/** Notices under the same licence, with its text once. */
function Licence({
  name,
  notices,
}: {
  name: Notice["licence"];
  notices: Notice[];
}) {
  const { title, text } = licenceTexts[name];
  return (
    <section className="flex flex-col gap-3 text-sm text-muted-foreground">
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      <ul className="flex flex-col gap-1">
        {notices.map(({ work, url, copyright }) => (
          <li key={work}>
            {copyright} (
            <a href={url} className={linkClass}>
              {work}
            </a>
            )
          </li>
        ))}
      </ul>
      {text.split("\n\n").map((paragraph) => (
        <p key={paragraph} className="wrap-break-word text-pretty">
          {paragraph.replaceAll("\n", " ")}
        </p>
      ))}
    </section>
  );
}

export default function IconLicencesPage() {
  return (
    <article className="flex max-w-3xl flex-col gap-10">
      <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
        Icon licences
      </h1>
      {getLibraries().map(({ id, name, url, styles }) => {
        const notices = getAllNotices(id, styles);
        const licences = [...new Set(notices.map(({ licence }) => licence))];
        return (
          <section
            key={id}
            aria-labelledby={id}
            className="flex flex-col gap-6"
          >
            <h2 id={id} className="scroll-mt-20 text-2xl font-semibold">
              <a href={url} className={linkClass}>
                {name}
              </a>
            </h2>
            {licences.map((licence) => (
              <Licence
                key={licence}
                name={licence}
                notices={notices.filter((one) => one.licence === licence)}
              />
            ))}
          </section>
        );
      })}
    </article>
  );
}
