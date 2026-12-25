import { getIconItem, getIconMarkdown } from "@/icons/item";
import { notFound, untilDeploy } from "@/icons/request";

/**
 * `<id>.json` for the shadcn installer, `<id>.md` for agents to read. Made
 * when asked for: there are too many icons to make them all in a build.
 */
export async function GET(
  _: Request,
  { params }: RouteContext<"/r/icons/[file]">,
) {
  const { file } = await params;
  const [, id, extension] = file.match(/^([a-z0-9-]+)\.(json|md)$/) ?? [];

  if (extension === "json") {
    const item = await getIconItem(id);
    if (item) return Response.json(item, { headers: untilDeploy });
  }
  if (extension === "md") {
    const text = await getIconMarkdown(id);
    if (text) {
      return new Response(text, {
        headers: {
          ...untilDeploy,
          "Content-Type": "text/markdown; charset=utf-8",
        },
      });
    }
  }
  return notFound("No such icon. Search at /r/icons.json?q=");
}
