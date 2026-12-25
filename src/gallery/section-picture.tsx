import Image from "next/image";
import { cn } from "@/lib/utils";
import { pictures } from "@/registry/pictures";

/**
 * A still picture of a section, in the mode of the page. Only the one that
 * shows is downloaded.
 */
export function SectionPicture({
  name,
  title,
  sizes,
  className,
}: {
  name: string;
  title: string;
  sizes: string;
  className?: string;
}) {
  const picture = pictures[name];

  return (
    <div
      className={cn(
        "flex aspect-16/10 items-center justify-center overflow-hidden rounded-t-xl bg-muted",
        className,
      )}
    >
      {picture ? (
        (["light", "dark"] as const).map((mode) => (
          <Image
            key={mode}
            src={`/previews/${picture[mode]}`}
            alt=""
            width={1200}
            height={picture.height}
            sizes={sizes}
            className={cn(
              "w-full",
              mode === "light"
                ? "in-data-[mode=dark]:hidden"
                : "in-data-[mode=light]:hidden",
            )}
          />
        ))
      ) : (
        <span
          aria-hidden
          className="p-4 text-center text-2xl font-semibold text-balance text-muted-foreground"
        >
          {title}
        </span>
      )}
    </div>
  );
}
