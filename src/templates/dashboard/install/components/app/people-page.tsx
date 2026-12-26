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
import { capitalize, countWords, inWords } from "../../lib/words";
import { useApp } from "./app-context";
import { PageHeader } from "./app-frame";
import { getPhoneHref } from "./note-words";
import { PageProblem } from "./page-problem";
import { PhoneList } from "./phone-list";
import { linkClass } from "./styles";

const title = "Who’s on";

export function PeoplePage({ result }: { result?: Result<Person[]> }) {
  const { me } = useApp();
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
            <Skeleton label="Loading">Five people. One is on now.</Skeleton>
          )
        }
        actions={may(me, "invite") && <Invite />}
      />
      <People people={result?.data} />
    </>
  );
}

function sayWho(people: Person[]) {
  const now = people.filter(({ today }) => today?.isOn).length;
  const all = capitalize(countWords(people.length, "person", "people"));
  if (now === 0) return `${all}. Nobody is on now.`;
  return `${all}. ${capitalize(inWords(now))} ${now === 1 ? "is" : "are"} on now.`;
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
  const { me, to } = useApp();
  // It stays in the page. In the address it would be a name.
  const [q, setQ] = useState("");
  const words = q.trim().toLowerCase().split(/\s+/);
  const rows = getInOrder(people ?? []).filter(({ name, does }) =>
    words.every((word) => `${name} ${does}`.toLowerCase().includes(word)),
  );
  const columns: TableColumn<Person>[] = [
    {
      key: "name",
      header: "Name",
      cell: ({ id, name }) => (
        <span className="flex max-w-80 items-center gap-3 whitespace-normal">
          <Avatar aria-hidden size="sm" name={name} />
          <SiteLink href={to(`/people/${id}`)} className={linkClass}>
            {name}
          </SiteLink>
        </span>
      ),
    },
    {
      key: "today",
      header: "Today",
      width: "9rem",
      cell: ({ today }) =>
        today?.isOn ? (
          <Badge tone="success">On now</Badge>
        ) : (
          today && `${today.from} to ${today.until}`
        ),
    },
    { key: "does", header: "Does", width: "9rem" },
    {
      key: "phone",
      header: "Phone",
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
      title={`Nobody called “${q.trim()}”.`}
      action={
        <Button
          variant="outline"
          className="max-md:h-11"
          onClick={() => setQ("")}
        >
          Show all {people?.length.toLocaleString("en")}
        </Button>
      }
    />
  );
  return (
    <div className="max-w-[62rem] px-4 pb-10 md:px-8 md:pb-16">
      <SearchField
        collapsible={false}
        label="Search people"
        placeholder="Name or what they do"
        value={q}
        inert={!people}
        onChange={(event) => setQ(event.target.value)}
        className="mb-4 w-full md:max-w-72"
      />
      <p role="status" className="sr-only">
        {q.trim() && countWords(rows.length, "person", "people")}
      </p>
      <PhoneList
        label={title}
        loadingRows={people ? 0 : 5}
        items={rows.map(({ id, name, does, phone, today }) => ({
          id,
          title: name,
          href: to(`/people/${id}`),
          badge: today?.isOn && <Badge tone="success">On now</Badge>,
          detail: today
            ? `${does}, ${today.isOn ? "until" : `${today.from} to`} ${today.until}`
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
              <span className="sr-only">Ring {name}, </span>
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
            ? "This is example data, so nobody was let in."
            : "That didn’t get through. Nobody was let in."),
      );
      return;
    }
    setIsOpen(false);
    setEmail("");
    setError(undefined);
    toast(
      setup.data === "example"
        ? "Nobody was written to. This is the example."
        : "The invitation is on its way.",
    );
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={setIsOpen}
      dismissible={!isSending}
      size="sm"
      title="Let somebody in"
      trigger={<Button className="max-md:h-11">Let somebody in</Button>}
      actions={
        <>
          <Button variant="outline" data-close disabled={isSending}>
            Cancel
          </Button>
          <Button type="submit" form="invite" loading={isSending}>
            Let them in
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
          label="Email"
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
          label="What they may do"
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
