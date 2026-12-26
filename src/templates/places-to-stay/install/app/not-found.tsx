import type { Metadata } from "next";
import { NotFoundPage } from "../components/site/not-found-page";
import { SetMode } from "../components/site/set-mode";
import { agency } from "../lib/agency";

export const metadata: Metadata = {
  title: `${agency.copy.notFound.title} | ${agency.name}`,
};

export default function Page() {
  return (
    <>
      <SetMode mode={agency.look.mode} />
      <NotFoundPage agency={agency} />
    </>
  );
}
