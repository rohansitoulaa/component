import { Button } from "@/library/button/button";
import { Tooltip } from "./tooltip";

export function PublishButton() {
  return (
    <Tooltip content="Goes live on the site within a minute">
      <Button type="submit">Publish</Button>
    </Tooltip>
  );
}
