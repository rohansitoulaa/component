"use client";

import { useTransition, type MouseEvent, type ReactNode } from "react";
import { BarChart } from "@/library/bar-chart/bar-chart";
import { getButtonClass } from "@/library/button/button";
import { EmptyState } from "@/library/empty-state/empty-state";
import { StatsRow } from "@/library/stats-row/stats-row";
import { Table, type TableColumn } from "@/library/table/table";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import type { Result, Week } from "../../lib/data/types";
import { addDays, formatDay, formatPeriod } from "../../lib/dates";
import { getNotePath } from "../../lib/query";
import { texts } from "../../lib/texts";
import { capitalize } from "../../lib/words";
import { useApp } from "./app-context";
import { PageHeader } from "./app-frame";
import { formatWritten } from "./note-words";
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
  return (
    <>
      <PageHeader />
      <Figures week={result?.data} />
    </>
  );
}

function NoNights() {
  return (
    <>
      <PageHeader />
      <EmptyState headingLevel={1} title={words.empty} className="md:pt-24" />
    </>
  );
}

function getSummary({ left, leftBefore, nights, period, isRunning }: Week) {
  if (left === null) return words.noCount;
  const most = nights
    .filter(({ night }) => night >= period.from)
    .reduce((best, each) =>
      (each.count ?? 0) > (best.count ?? 0) ? each : best,
    );
  return words.getSummary({
    count: left,
    before: leftBefore,
    isRunning,
    most: most.count ? { day: most.night, count: most.count } : undefined,
  });
}

type Thing = Week["comesBack"][number];

function Figures({ week }: { week?: Week }) {
  const { me, go, to, has } = useApp();
  const [isPending, startTransition] = useTransition();
  const readBefore = words.getReadInTime(
    week?.nightEndsAt ?? me.place.nightEndsAt,
  );
  const items = [
    { title: words.left, value: week ? week.left : 0 },
    ...(has.markRead
      ? [{ title: readBefore, value: week ? week.readInTime : 0 }]
      : []),
    { title: words.still, value: week ? week.still : 0 },
  ];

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

  return (
    <div className="max-w-[79rem] pb-10 md:pb-16">
      <StatsRow
        headingLevel={1}
        title={words.getTitle(me.place.name)}
        period={
          week ? (
            words.getPeriod(
              formatPeriod(week.period.from, week.period.until),
              week.isRunning,
            )
          ) : (
            // Holds the line until the days are known.
            <span className="invisible">{words.waitingPeriod}</span>
          )
        }
        items={items}
        lead={false}
        loading={!week}
        duration={0}
        action={
          <nav
            aria-label={words.weeks}
            className="flex min-h-10 flex-wrap gap-2 max-md:min-h-11"
          >
            {!week && (
              // Holds the place of the links.
              <span
                className={getButtonClass({
                  variant: "outline",
                  className: "invisible max-md:h-11",
                })}
              >
                {words.before}
              </span>
            )}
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
        className={`transition-opacity duration-150 md:[&_h1]:text-3xl ${isPending ? "opacity-60 delay-150" : ""}`}
      />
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
      />
      <section className="px-4 py-6 md:px-8">
        <h2 className="mb-3 text-xl leading-7 font-semibold">
          {words.comesBack}
        </h2>
        <PhoneList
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
                  <p>{words.getLast(formatWritten(last.writtenAt, lastDay))}</p>
                  <p>{words.getSince(formatWritten(since, lastDay))}</p>
                </>
              ),
              end: capitalize(words.getTimes(times)),
            }),
          )}
        />
        {week?.comesBack.length === 0 && (
          <p className="text-muted-foreground md:hidden">{words.nothing}</p>
        )}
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
          empty={words.nothing}
          className="max-md:hidden"
        />
      </section>
    </div>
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
