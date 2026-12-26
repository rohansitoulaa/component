"use client";

import { getButtonClass } from "@/library/button/button";
import {
  ProfileMember,
  type ProfileMemberActivity,
} from "@/library/profile-member/profile-member";
import { Skeleton } from "@/library/skeleton/skeleton";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { app } from "../../lib/app";
import type { PersonPage as Answer, Result } from "../../lib/data/types";
import { getFirstName } from "../../lib/words";
import { useApp } from "./app-context";
import { PageHeader } from "./app-frame";
import { formatWritten, getDay, getPhoneHref } from "./note-words";
import { PageProblem } from "./page-problem";

export function PersonPage({ result }: { result?: Result<Answer> }) {
  if (!result) return <Waiting />;
  if (!result.ok)
    return (
      <PageProblem title="Who’s on" problem={result.problem} what="people" />
    );
  return <OnePerson {...result.data} />;
}

const did = { wrote: "Wrote", answered: "Answered", closed: "Dealt with" };

function OnePerson({ person, open, lately }: Answer) {
  const { me, to } = useApp();
  const { id, name, does, phone, role, today } = person;
  const lastDay = lately[0] && getDay(lately[0].at);
  const isMe = id === me.id;
  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: "Who’s on", href: to("/people") },
          { label: name, href: to(`/people/${id}`) },
        ]}
      />
      <ProfileMember
        // Another person starts over, with the first few of what they did.
        key={id}
        name={name}
        jobTitle={does}
        state={today?.isOn ? { label: "On now", tone: "success" } : undefined}
        action={
          !isMe && (
            <SiteLink
              href={to(`/notes/new?to=${id}`)}
              className={getButtonClass({ className: "max-md:h-11" })}
            >
              Leave a note
            </SiteLink>
          )
        }
        details={[
          ...(phone
            ? [{ label: "Phone", value: phone, href: getPhoneHref(phone) }]
            : []),
          ...(today
            ? [{ label: "Today", value: `${today.from} to ${today.until}` }]
            : []),
          { label: `At ${me.place.name}`, value: app.roles[role].label },
        ]}
        work={open.map(({ id: note, title, next, kind }) => ({
          title,
          href: to(`/notes/${note}`),
          detail: next,
          state: { label: app.kinds[kind].label },
        }))}
        workTitle={isMe ? "For you" : `For ${getFirstName(name)}`}
        workEmpty="Nothing is open."
        activity={lately.map(
          ({ note, at, did: what, words }): ProfileMemberActivity => ({
            time: formatWritten(at, lastDay),
            dateTime: at,
            text: `${did[what]}: ${note.title}`,
            quote: words,
            href: to(`/notes/${note.id}`),
          }),
        )}
        linkComponent={SiteLink}
        className="max-w-[72rem] *:mx-0"
      />
    </>
  );
}

/** As high as what comes, part by part. */
function Waiting() {
  const { to } = useApp();
  return (
    <>
      <PageHeader breadcrumbs={[{ label: "Who’s on", href: to("/people") }]} />
      <div className="max-w-[72rem] px-4 py-6 md:px-8 md:py-8">
        <div className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-center sm:pb-8">
          <div className="flex grow items-center gap-4">
            <Skeleton shape="circle" className="size-20 shrink-0" />
            <div>
              <h1 className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
                <Skeleton label="Loading">Their full name</Skeleton>
              </h1>
              <p className="mt-1">
                <Skeleton>Repairs</Skeleton>
              </p>
            </div>
          </div>
          <Skeleton shape="block" className="h-11 sm:w-32 md:h-10" />
        </div>
        <div className="mt-6 max-w-2xl sm:mt-8">
          <Skeleton lines={6} />
        </div>
      </div>
    </>
  );
}
