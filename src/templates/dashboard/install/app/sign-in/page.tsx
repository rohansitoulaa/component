import type { Metadata } from "next";
import { SignInPage } from "../../components/app/sign-in-page";
import { sendLink } from "../../lib/sign-in";

export const metadata: Metadata = { title: "Sign in" };

export default function Page() {
  return <SignInPage sendLink={sendLink} />;
}
