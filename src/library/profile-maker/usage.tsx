import { ProfileMaker } from "./profile-maker";

export function PotterPage() {
  return (
    <ProfileMaker
      name="Nell Ashdown"
      lines={["I make bowls for soup eaten standing up."]}
      photo={
        <img src="/photos/nell.jpg" alt="Wet hands shaping a bowl on a wheel" />
      }
      emailTitle="Broke one?"
      email="nell@dunnock.example"
      workTitle="Out of the last firing"
      work={[
        {
          title: "Breakfast bowl",
          detail: "14 cm",
          href: "/shop/breakfast-bowl",
          image: <img src="/photos/breakfast-bowl.jpg" alt="White bowls" />,
        },
        {
          title: "Mug",
          detail: "Holds 350 ml",
          href: "/shop/mug",
          image: <img src="/photos/mug.jpg" alt="Two mugs with a rust rim" />,
        },
      ]}
    />
  );
}
