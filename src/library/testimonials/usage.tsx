import { Testimonials } from "./testimonials";

export function Neighbours() {
  return (
    <Testimonials
      title="Ask next door"
      items={[
        {
          quote:
            "The stain over Ellie’s bed was gone by Thursday. I’d painted over it twice.",
          name: "Dana Whitlow",
          detail: "Chimney flashing, Alder Street",
          image: (
            <img src="/alder-street.jpg" alt="A white house with a porch" />
          ),
        },
        {
          quote:
            "Josie went up, came down and said it had ten good years left.",
          name: "Marcus Bell",
          detail: "Inspection, Quarry Road",
          image: <img src="/quarry-road.jpg" alt="A roof corner with snow" />,
        },
      ]}
    />
  );
}
