import { OrderConfirmation } from "./order-confirmation";

export function ThankYou({ isFirstVisit }: { isFirstVisit: boolean }) {
  return (
    <OrderConfirmation
      title="Thank you, Nell. We’re finding a box."
      text="The receipt went to nell@post.example."
      orderNumber="2417"
      address={["Nell Ambry", "14 Lower Lane", "Hathersby", "HB4 7QX"]}
      postage="Free"
      drawString={isFirstVisit}
      steps={[
        { day: "Wednesday", text: "we wrap six pots in too much paper." },
        { day: "Thursday", text: "the van comes at three." },
        { day: "Friday or Saturday", text: "it’s with you." },
      ]}
      actions={[
        { label: "Track the parcel", href: "/orders/2417/track" },
        {
          label: "Change the address",
          href: "/orders/2417/address",
          hint: "Until Wednesday noon",
        },
      ]}
    />
  );
}
