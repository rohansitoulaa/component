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
import { getNotePath } from "../../lib/query";
import { findKind } from "../../lib/statuses";
import { texts } from "../../lib/texts";
import { getFirstName, getPhoneHref } from "../../lib/words";
import { useApp } from "./app-context";
import { PageHeader } from "./app-frame";
import { formatWritten, getDay } from "./note-words";
import { PageProblem } from "./page-problem";
import { Unshown } from "./unshown";

export function PersonPage({ result }: { result?: Result<Answer> }) {
  if (!result) return <Waiting />;
  if (!result.ok)
    return (
      <PageProblem
        title={pages.people}
        problem={result.problem}
        what="people"
      />
    );
  return <OnePerson {...result.data} />;
}

const { person: words, people: labels, pages } = texts;

function OnePerson({ person, open, lately, unshown = 0 }: Answer) {
  const { me, to, has } = useApp();
  const { id, name, does, phone, role, today } = person;
  const lastDay = lately[0] && getDay(lately[0].at);
  const isMe = id === me.id;
  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: pages.people, href: to("/people") },
          { label: name, href: to(`/people/${id}`) },
        ]}
      />
      <ProfileMember
        // Another person starts over, with the first few of what they did.
        key={id}
        name={name}
        jobTitle={does}
        state={
          today?.isOn ? { label: labels.onNow, tone: "success" } : undefined
        }
        action={
          !isMe &&
          has.addNote && (
            <SiteLink
              href={to(`${getNotePath("new")}?to=${id}`)}
              className={getButtonClass({ className: "max-md:h-11" })}
            >
              {pages.new}
            </SiteLink>
          )
        }
        details={[
          ...(phone
            ? [{ label: labels.phone, value: phone, href: getPhoneHref(phone) }]
            : []),
          ...(today
            ? [
                {
                  label: labels.today,
                  value: texts.today.getHours(today.from, today.until),
                },
              ]
            : []),
          { label: words.getAt(me.place.name), value: app.roles[role].label },
        ]}
        work={open.map(({ id: note, title, next, kind }) => ({
          title,
          href: to(getNotePath(note)),
          detail: next,
          state: getState(kind),
        }))}
        workTitle={isMe ? words.yours : words.getWork(getFirstName(name))}
        workEmpty={unshown > 0 ? texts.frame.getUnshown(unshown) : words.noWork}
        activity={lately.map(
          ({ note, at, did: what, words: quote }): ProfileMemberActivity => ({
            time: formatWritten(at, lastDay),
            dateTime: at,
            text: `${words.did[what]}: ${note.title}`,
            quote,
            href: to(getNotePath(note.id)),
          }),
        )}
        linkComponent={SiteLink}
        className="max-w-[72rem] *:mx-0"
      />
      {open.length > 0 && (
        <Unshown count={unshown} className="px-4 pb-10 md:px-8" />
      )}
    </>
  );
}

function getState(kind?: string) {
  const found = findKind(kind);
  return found && { label: found.label };
}

/** As high as what comes, part by part. */
function Waiting() {
  const { to } = useApp();
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: pages.people, href: to("/people") }]}
      />
      <div className="max-w-[72rem] px-4 py-6 md:px-8 md:py-8">
        <div className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-center sm:pb-8">
          <div className="flex grow items-center gap-4">
            <Skeleton shape="circle" className="size-20 shrink-0" />
            <div>
              <h1 className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
                <Skeleton label={texts.loading}>{words.waitingName}</Skeleton>
              </h1>
              <p className="mt-1">
                <Skeleton>{words.waitingDoes}</Skeleton>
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
