"use client";

import Link from "next/link";
import { ProfileMember, type ProfileMemberWork } from "./profile-member";

export function PersonPage({
  person,
  jobs,
}: {
  person: { id: string; name: string; job: string; phone: string };
  jobs: ProfileMemberWork[];
}) {
  return (
    <ProfileMember
      name={person.name}
      jobTitle={person.job}
      linkComponent={Link}
      menuItems={[
        { label: "Leave a note", href: `/notes/new?to=${person.id}` },
      ]}
      details={[
        { label: "Phone", value: person.phone, href: `tel:${person.phone}` },
      ]}
      work={jobs}
      activity={[
        {
          time: "Yesterday, 23:52",
          dateTime: "2027-06-13T23:52",
          text: "Answered Odile",
        },
      ]}
    />
  );
}
