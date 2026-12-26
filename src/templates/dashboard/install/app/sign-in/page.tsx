import type { Metadata } from "next";
import { SignInPage } from "../../components/app/sign-in-page";
import { sendLink } from "../../lib/sign-in";
import { texts } from "../../lib/texts";

export const metadata: Metadata = { title: texts.pages.signIn };

export default function Page() {
  return <SignInPage sendLink={sendLink} />;
}
