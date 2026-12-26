"use client";

import { useTransition, type MouseEvent, type ReactNode } from "react";
import { BarChart } from "@/library/bar-chart/bar-chart";
import { getButtonClass } from "@/library/button/button";
import { EmptyState } from "@/library/empty-state/empty-state";
import { Skeleton } from "@/library/skeleton/skeleton";
import { Table, type TableColumn } from "@/library/table/table";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import type { Result, Week } from "../../lib/data/types";
import {
  addDays,
  formatDay,
  formatPeriod,
  getMonthName,
} from "../../lib/dates";
import { getNotePath } from "../../lib/query";
import { texts } from "../../lib/texts";
import { capitalize } from "../../lib/words";
import { useApp } from "./app-context";
import { PageHeader } from "./app-frame";
import { formatWritten, getDay } from "./note-words";
import { PageProblem } from "./page-problem";
import { PhoneList } from "./phone-list";
import { linkClass } from "./styles";

const words = texts.week;

export function WeekPage({ result }: { result?: Result<Week> }) {
  if (result && !result.ok)
    return (
      <PageProblem
        title={texts.pages.week}
        problem={result.problem}
        what="week"
      />
    );
  if (result?.data.nights.length === 0) return <NoNights />;
  return <Figures week={result?.data} />;
}

function NoNights() {
  return (
    <>
      <PageHeader />
      <EmptyState headingLevel={1} title={words.empty} className="md:pt-24" />
    </>
  );
}

function getSummary({ left, leftBefore, nights, period }: Week) {
  if (left === null) return words.noCount;
  const most = nights
    .filter(({ night }) => night >= period.from)
    .reduce((best, each) =>
      (each.count ?? 0) > (best.count ?? 0) ? each : best,
    );
  return words.getSummary({
    before: leftBefore,
    most: most.count ? { day: most.night, count: most.count } : undefined,
  });
}

type Thing = Week["comesBack"][number];

/** What was the same each time that somebody looked. */
const getOneCause = ({ causes }: Thing) =>
  causes.length > 1 && causes.every((cause) => cause === causes[0])
    ? causes[0]
    : undefined;

/** What the week says, in a sentence: something with one cause that came back,
    or else what broke the most often. */
function getFinding({ comesBack, period }: Week) {
  const thing = comesBack.find(getOneCause) ?? comesBack[0];
  if (!thing) return { title: words.nothing };
  const since = getDay(thing.since);
  const isLongAgo = since < addDays(period.until, -330);
  const cause = getOneCause(thing);
  return {
    title: words.getFinding({
      thing: capitalize(thing.thing),
      times: thing.times,
      since: `${getMonthName(since)}${isLongAgo ? ` ${since.slice(0, 4)}` : ""}`,
      isThisMonth: since.slice(0, 7) === period.until.slice(0, 7),
    }),
    detail: cause
      ? words.getOneCause(capitalize(cause), thing.causes.length)
      : sayCauses(thing.causes) && `${sayCauses(thing.causes)}.`,
  };
}

/** The figures as a sentence. One that didn't come is left out, and it says so. */
function getFigures(week: Week, hasMarks: boolean) {
  const { left, readInTime, still, period, isRunning, nightEndsAt } = week;
  const parts = [
    left !== null && words.getLeft(left),
    hasMarks && readInTime !== null && words.getRead(readInTime, nightEndsAt),
    still !== null && words.getStill(still),
  ].filter((part) => part !== false);
  const isMissing =
    left === null || still === null || (hasMarks && readInTime === null);
  const days = formatPeriod(period.from, period.until);
  return [
    words.getPeriod(days, isRunning),
    parts.length > 0 && `${capitalize(parts.join(", "))}.`,
    isMissing && words.noCount,
  ]
    .filter(Boolean)
    .join(" ");
}

function Figures({ week }: { week?: Week }) {
  const { go, to, has } = useApp();
  const [isPending, startTransition] = useTransition();
  const finding = week && getFinding(week);

  /** The figures of before stay until the others are there. */
  const show = (href: string) => (event: MouseEvent) => {
    const { ctrlKey, metaKey, shiftKey } = event;
    if (event.defaultPrevented || ctrlKey || metaKey || shiftKey) return;
    event.preventDefault();
    startTransition(() => go(href, { scroll: false }));
  };
  const toWeek = (days: number) =>
    to(`/week?week=${addDays(week?.period.from ?? "", days)}`);
  const next = week && addDays(week.period.from, 7);
  const lastDay = week?.period.until ?? "";

  const columns: TableColumn<Thing>[] = [
    {
      key: "thing",
      header: words.thing,
      cell: ({ thing, last }) => (
        <span className="block max-w-72 whitespace-normal">
          <SiteLink href={to(getNotePath(last.id))} className={linkClass}>
            {thing}
          </SiteLink>
        </span>
      ),
    },
    {
      key: "times",
      header: words.times,
      width: "6rem",
      numeric: true,
      cell: ({ times }) => times.toLocaleString("en"),
    },
    {
      key: "last",
      header: words.last,
      width: "10rem",
      cell: ({ last }) => formatWritten(last.writtenAt, lastDay),
    },
    {
      key: "since",
      header: words.since,
      width: "10rem",
      cell: ({ since }) => formatWritten(since, lastDay),
    },
    {
      key: "causes",
      header: words.cause,
      width: "14rem",
      cell: ({ causes }) => sayCauses(causes) || words.noCause,
    },
  ];

  const late = `transition-opacity duration-150 ${isPending ? "opacity-60 delay-150" : ""}`;

  return (
    <>
      <PageHeader
        title={
          finding?.title ?? (
            <Skeleton label={texts.loading}>{words.waitingTitle}</Skeleton>
          )
        }
        detail={
          week ? finding?.detail : <Skeleton>{words.waitingDetail}</Skeleton>
        }
        headClassName={`max-w-[79rem] ${late}`}
        actions={
          <nav
            aria-label={words.weeks}
            className="flex min-h-10 flex-wrap gap-2 max-md:min-h-11"
          >
            {week?.hasBefore && (
              <WeekLink href={toWeek(-7)} onClick={show(toWeek(-7))}>
                {words.before}
              </WeekLink>
            )}
            {week && !week.isRunning && next && (
              <WeekLink href={toWeek(7)} onClick={show(toWeek(7))}>
                {words.after}
              </WeekLink>
            )}
          </nav>
        }
      />
      <div className="max-w-[79rem] pb-10 md:pb-16">
        <p className={`px-4 text-pretty tabular-nums md:px-8 ${late}`}>
          {week ? (
            getFigures(week, has.markRead)
          ) : (
            <Skeleton>{words.waitingFigures}</Skeleton>
          )}
        </p>
        {week?.comesBack.length !== 0 && (
          <section className="px-4 pt-8 md:px-8">
            <h2 className="mb-3 text-xl leading-7 font-semibold">
              {words.comesBack}
            </h2>
            <div className="@container">
              <PhoneList
                className="@min-[50rem]:hidden"
                label={words.comesBack}
                loadingRows={week ? 0 : 3}
                loadingLines={3}
                isLate={isPending}
                items={(week?.comesBack ?? []).map(
                  ({ thing, times, since, last, causes }) => ({
                    id: thing,
                    title: thing,
                    href: to(getNotePath(last.id)),
                    detail: (
                      <>
                        <p>{sayCauses(causes) || words.noCause}</p>
                        <p>
                          {words.getLast(
                            formatWritten(last.writtenAt, lastDay),
                          )}
                        </p>
                        <p>{words.getSince(formatWritten(since, lastDay))}</p>
                      </>
                    ),
                    end: capitalize(words.getTimes(times)),
                  }),
                )}
              />
              <Table
                label={words.comesBack}
                density="compact"
                columns={columns}
                rows={week?.comesBack ?? []}
                getRowId={({ thing }) => thing}
                getRowLabel={({ thing }) => thing}
                state={!week || isPending ? "loading" : "ready"}
                loadingRows={3}
                sortRows={false}
                className="@max-[50rem]:hidden"
              />
            </div>
          </section>
        )}
        <BarChart
          title={words.chart}
          summary={week ? getSummary(week) : words.waitingSummary}
          items={(week?.nights ?? []).map(({ night, count }) => ({
            label: formatDay(night, { short: true }).replace(/ \S+$/, ""),
            longLabel: formatDay(night),
            value: count,
          }))}
          compareFrom={7}
          names={[words.before, week?.isRunning ? words.this : words.that]}
          format={texts.list.getCount}
          labels={{ item: words.chartItem, value: words.chartValue }}
          emptyText={words.chartEmpty}
          loading={!week || isPending}
          className="pt-8"
        />
      </div>
    </>
  );
}

function WeekLink({
  href,
  onClick,
  children,
}: {
  href: string;
  onClick: (event: MouseEvent) => void;
  children: ReactNode;
}) {
  return (
    <SiteLink
      href={href}
      onClick={onClick}
      className={getButtonClass({
        variant: "outline",
        className: "max-md:h-11",
      })}
    >
      {children}
    </SiteLink>
  );
}

/** "The door seal, two times". Nobody has to find out each time. */
function sayCauses(causes: string[]) {
  const times = new Map<string, number>();
  for (const cause of causes) times.set(cause, (times.get(cause) ?? 0) + 1);
  return [...times]
    .map(
      ([cause, count]) =>
        `${capitalize(cause)}${count > 1 ? `, ${words.getTimes(count)}` : ""}`,
    )
    .join(". ");
}
