import { Button } from "@/library/button/button";
import { Alert } from "./alert";

export function CardProblem({
  last4,
  onChange,
}: {
  last4: string;
  onChange: () => void;
}) {
  return (
    <Alert
      tone="danger"
      title={`The card ending in ${last4} was declined`}
      action={
        <Button size="sm" variant="outline" onClick={onChange}>
          Use another card
        </Button>
      }
    >
      Nothing was charged. We try again on Friday.
    </Alert>
  );
}
