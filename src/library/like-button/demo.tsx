import type { DemoProps } from "@/registry/define";
import { LikeButton } from "./like-button";
import type meta from "./meta";

export default function Demo(props: DemoProps<typeof meta>) {
  return <LikeButton {...props} />;
}
