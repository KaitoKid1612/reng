import { givenName } from "@/lib/given-name";
import { tintOf } from "@/lib/name-tint";

interface AvatarProps {
  name: string;
}

/** The first letter of a person's given name on a tint that stays theirs; the name is beside it. */
export function Avatar({ name }: AvatarProps) {
  const word = givenName(name).split(" ").at(-1) ?? "";
  return (
    <span className="avatar" data-tint={tintOf(name)} aria-hidden="true">
      {([...word][0] ?? "?").toLocaleUpperCase("vi")}
    </span>
  );
}
