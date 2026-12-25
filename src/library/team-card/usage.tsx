import Image from "next/image";
import { TeamCard } from "./team-card";

type Member = {
  name: string;
  role: string;
  photo?: string;
  phone: string;
  email: string;
};

export function Team({ members }: { members: Member[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {members.map(({ name, role, photo, phone, email }) => (
        <TeamCard
          key={email}
          name={name}
          jobTitle={role}
          photo={photo && <Image src={photo} alt={name} fill sizes="24rem" />}
          contacts={[
            { label: "Phone", value: phone, href: `tel:${phone}`, copy: true },
            {
              label: "Email",
              value: email,
              href: `mailto:${email}`,
              copy: true,
            },
          ]}
        />
      ))}
    </div>
  );
}
