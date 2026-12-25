"use client";

import { getButtonClass } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { ProfileMember } from "./profile-member";

export default function Demo({
  state,
  work,
  ...props
}: DemoProps<typeof meta>) {
  return (
    <ProfileMember
      {...props}
      // Starts over with another number.
      key={props.showFirst}
      name="Reyes Okafor"
      jobTitle="Repairs, for three kitchens"
      state={
        state === "asleep"
          ? { label: "Asleep until six" }
          : { label: "On the way", tone: "success" }
      }
      action={
        <a
          href="tel:+15035550176"
          className={getButtonClass({ className: "max-md:h-11" })}
        >
          Ring Reyes
        </a>
      }
      menuItems={[
        { label: "Leave a note", href: "/notes/new?to=reyes" },
        { label: "Give a job", href: "/fix/new?to=reyes" },
        {
          group: [
            {
              label: "Remove from Alder Street",
              href: "/people/reyes/remove",
              destructive: true,
            },
          ],
        },
      ]}
      detailsTitle="How to reach him"
      details={[
        { label: "Phone", value: "(503) 555-0176", href: "tel:+15035550176" },
        {
          label: "Email",
          value: "reyes@alderstreet.example",
          href: "mailto:reyes@alderstreet.example",
        },
        { label: "Usually in", value: "Tuesday and Friday, from seven" },
        { label: "At night", value: "Only for freezers" },
      ]}
      workTitle="On his list"
      workEmpty="Nothing. Don’t tell the freezer."
      work={
        work
          ? [
              {
                title: "Freezer two",
                href: "/fix/freezer-two",
                detail: "Door seal again. The new one is on the van.",
                state: { label: "Today", tone: "info" },
              },
              {
                title: "The mixer that hums",
                href: "/fix/mixer",
                detail: "It hums in B flat. He wants to hear it cold.",
                state: { label: "Friday" },
              },
              {
                title: "Back door at Pier Nine",
                href: "/fix/pier-nine-door",
                detail: "Waiting for a hinge from Tacoma since the 4th.",
                state: { label: "Waiting", tone: "warning" },
              },
            ]
          : []
      }
      activityTitle="Lately"
      activity={[
        {
          time: "Today, 05:58",
          text: "Read the note about freezer two",
          href: "/notes/freezer-two",
        },
        {
          time: "Yesterday, 23:52",
          text: "Answered Odile",
          quote: "Keep it shut till then.",
        },
        {
          time: "Friday, 11:20",
          text: "Finished the proofing cabinet",
          href: "/fix/proofing-cabinet",
        },
        { time: "Friday, 10:40", text: "Brought the good ladder back" },
        {
          time: "Friday, 07:05",
          text: "Left a note for the morning",
          quote: "Took the good ladder. Back by ten.",
        },
        {
          time: "Tuesday, 08:15",
          text: "Changed the light over the sink",
          href: "/fix/sink-light",
        },
      ]}
    />
  );
}
