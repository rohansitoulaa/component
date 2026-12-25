import { ProfileListing } from "./profile-listing";

export function HostPage() {
  return (
    <ProfileListing
      name="Tidewaiter, the old customs house"
      cover={
        <img src="/photos/customs-house.jpg" alt="A stone house by the water" />
      }
      about="Nine rooms and one front door."
      rating={{ value: 4.9, count: 318, href: "/reviews" }}
      facts={[
        { value: "2011", label: "First guest" },
        { value: "40 min", label: "Until Maud answers" },
      ]}
      contact={{
        label: "Ask the desk",
        href: "mailto:desk@tidewaiter.example",
      }}
      currency="GBP"
      locale="en-GB"
      listingsTitle="Free in June"
      listings={[
        {
          name: "Room 7",
          href: "/rooms/7",
          details: "Sleeps two, sees both tides",
          price: 210,
          photos: [
            <img key="7" src="/photos/room-7.jpg" alt="A lamplit bed" />,
          ],
        },
      ]}
    />
  );
}
