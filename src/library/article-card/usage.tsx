import Image from "next/image";
import Link from "next/link";
import { ArticleCard } from "./article-card";

export function LatestArticle() {
  return (
    <ArticleCard
      linkComponent={Link}
      href="/journal/tide-table"
      image={<Image src="/journal/tide.jpg" alt="" width={960} height={540} />}
      title="Who writes the tide table?"
      summary="A gauge on a pier and eighteen years of readings."
      date="2026-11-12"
      readingMinutes={7}
    />
  );
}
