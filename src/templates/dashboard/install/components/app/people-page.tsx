"use client";

import { useState } from "react";
import { Avatar } from "@/library/avatar/avatar";
import { Badge } from "@/library/badge/badge";
import { Button, getButtonClass } from "@/library/button/button";
import { Dialog } from "@/library/dialog/dialog";
import { EmptyState } from "@/library/empty-state/empty-state";
import { SearchField } from "@/library/search-field/search-field";
import { Select } from "@/library/select/select";
import { Skeleton } from "@/library/skeleton/skeleton";
import { Table, type TableColumn } from "@/library/table/table";
import { TextField } from "@/library/text-field/text-field";
import { toast } from "@/library/toast/toast";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { app } from "../../lib/app";
import type { Person, Result } from "../../lib/data/types";
import { may } from "../../lib/may";
import { setup } from "../../lib/setup";
import { texts } from "../../lib/texts";
import { getPhoneHref } from "../../lib/words";
import { useApp } from "./app-context";
import { PageHeader } from "./app-frame";
import { PageProblem } from "./page-problem";
import { PhoneList } from "./phone-list";
import { linkClass } from "./styles";

const words = texts.people;
const title = texts.pages.people;

export function PeoplePage({ result }: { result?: Result<Person[]> }) {
  const { me, has } = useApp();
  if (result && !result.ok)
    return <PageProblem title={title} problem={result.problem} what="people" />;
  return (
    <>
      <PageHeader
        title={title}
        detail={
          result ? (
            sayWho(result.data)
          ) : (
            <Skeleton label={texts.loading}>{words.waitingDetail}</Skeleton>
          )
        }
        actions={may(me, "invite") && has.invite && <Invite />}
      />
      <People people={result?.data} />
    </>
  );
}

function sayWho(people: Person[]) {
  // Where nobody has any hours, nobody keeps them.
  const hasHours = people.some(({ today }) => today);
  const now = people.filter(({ today }) => today?.isOn).length;
  return words.getDetail(people.length, hasHours ? now : undefined);
}

/** Who is there comes first, then who comes today, then the others by name. */
function getInOrder(people: Person[]) {
  const getPlace = ({ today }: Person) =>
    today?.isOn ? "0" : today ? `1${today.from}` : "2";
  return people.toSorted(
    (a, b) =>
      getPlace(a).localeCompare(getPlace(b)) ||
      a.name.localeCompare(b.name, "en"),
  );
}

function People({ people }: { people?: Person[] }) {
  const { me, to, has } = useApp();
  // It stays in the page. In the address it would be a name.
  const [q, setQ] = useState("");
  const typed = q.trim().toLowerCase().split(/\s+/);
  const rows = getInOrder(people ?? []).filter(({ name, does }) =>
    typed.every((word) => `${name} ${does}`.toLowerCase().includes(word)),
  );
  const columns: TableColumn<Person>[] = [
    {
      key: "name",
      header: words.name,
      cell: ({ id, name }) => (
        <span className="flex max-w-80 items-center gap-3 whitespace-normal">
          <Avatar aria-hidden size="sm" name={name} />
          {has.getPerson ? (
            <SiteLink href={to(`/people/${id}`)} className={linkClass}>
              {name}
            </SiteLink>
          ) : (
            name
          )}
        </span>
      ),
    },
    ...(!people || people.some(({ today }) => today)
      ? [
          {
            key: "today",
            header: words.today,
            width: "9rem",
            cell: ({ today }: Person) =>
              today?.isOn ? (
                <Badge tone="success">{words.onNow}</Badge>
              ) : (
                today && texts.today.getHours(today.from, today.until)
              ),
          },
        ]
      : []),
    { key: "does", header: words.does, width: "9rem" },
    {
      key: "phone",
      header: words.phone,
      width: "11rem",
      cell: ({ phone }) =>
        phone && (
          <a href={getPhoneHref(phone)} className={linkClass}>
            {phone}
          </a>
        ),
    },
  ];
  const nobody = (
    <EmptyState
      headingLevel={2}
      size="sm"
      title={words.getNobody(q.trim())}
      action={
        <Button
          variant="outline"
          className="max-md:h-11"
          onClick={() => setQ("")}
        >
          {words.getAll(people?.length ?? 0)}
        </Button>
      }
    />
  );
  return (
    <div className="max-w-[62rem] px-4 pb-10 md:px-8 md:pb-16">
      <SearchField
        collapsible={false}
        name="people"
        label={words.search}
        placeholder={words.searchHint}
        value={q}
        inert={!people}
        onChange={(event) => setQ(event.target.value)}
        className="mb-4 w-full md:max-w-72"
      />
      <p role="status" className="sr-only">
        {q.trim() && words.getCount(rows.length)}
      </p>
      <PhoneList
        label={title}
        loadingRows={people ? 0 : 5}
        items={rows.map(({ id, name, does, phone, today }) => ({
          id,
          title: name,
          href: has.getPerson ? to(`/people/${id}`) : undefined,
          badge: today?.isOn && <Badge tone="success">{words.onNow}</Badge>,
          detail: today
            ? words.getHours(does, today.from, today.until, today.isOn)
            : does,
          // Nobody rings themselves.
          end: phone && id !== me.id && (
            <a
              href={getPhoneHref(phone)}
              className={getButtonClass({
                variant: "outline",
                className: "h-11 tabular-nums",
              })}
            >
              <span className="sr-only">{words.getRing(name)}</span>
              {phone}
            </a>
          ),
        }))}
      />
      {people && rows.length === 0 && <div className="md:hidden">{nobody}</div>}
      <Table
        label={title}
        density="compact"
        columns={columns}
        rows={rows}
        getRowId={({ id }) => id}
        getRowLabel={({ name }) => name}
        state={people ? "ready" : "loading"}
        loadingRows={5}
        sortRows={false}
        empty={nobody}
        className="max-md:hidden"
      />
    </div>
  );
}

const roles = ["member", "lead"] as const;

function Invite() {
  const { actions } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<string>("member");
  const [error, setError] = useState<string>();
  const [isSending, setIsSending] = useState(false);

  async function send() {
    if (isSending) return;
    setIsSending(true);
    const result = await actions.invite(email, role);
    setIsSending(false);
    if (!result.ok) {
      setError(
        result.fields?.email ??
          (result.problem === "read-only"
            ? words.exampleFailed
            : result.problem === "unsure"
              ? words.unsure
              : words.failed),
      );
      return;
    }
    setIsOpen(false);
    setEmail("");
    setError(undefined);
    toast(setup.data === "example" ? words.exampleInvited : words.invited);
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={setIsOpen}
      dismissible={!isSending}
      size="sm"
      title={words.invite}
      trigger={<Button className="max-md:h-11">{words.invite}</Button>}
      actions={
        <>
          <Button variant="outline" data-close disabled={isSending}>
            {words.cancel}
          </Button>
          <Button type="submit" form="invite" loading={isSending}>
            {words.send}
          </Button>
        </>
      }
    >
      <form
        id="invite"
        // Never "get", which would put the address of a person in the page's.
        method="post"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
        className="grid gap-5"
      >
        <TextField
          label={words.email}
          name="email"
          type="email"
          autoCapitalize="none"
          spellCheck={false}
          value={email}
          error={error}
          onChange={(event) => {
            setEmail(event.target.value);
            setError(undefined);
          }}
        />
        <Select
          label={words.role}
          name="role"
          value={role}
          onValueChange={(value) => setRole(value ?? "member")}
          options={roles.map((value) => ({
            value,
            label: app.roles[value].choice,
          }))}
        />
      </form>
    </Dialog>
  );
}
