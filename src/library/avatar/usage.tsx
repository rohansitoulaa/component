import { Avatar, AvatarGroup } from "./avatar";

type Person = { name: string; photoUrl: string | null };

export function ProjectPeople({
  lead,
  members,
  memberCount,
}: {
  lead: Person;
  /** The first few are enough. */
  members: Person[];
  memberCount: number;
}) {
  return (
    <>
      <Avatar name={lead.name} src={lead.photoUrl} size="lg" />
      <AvatarGroup
        aria-label="Members"
        size="sm"
        people={members.map(({ name, photoUrl }) => ({ name, src: photoUrl }))}
        total={memberCount}
      />
    </>
  );
}
