import { givenName } from "@/lib/given-name";

import type { Tint } from "@/components/ui/icon-chip";

const TINTS: readonly Tint[] = ["indigo", "bell", "leaf", "plum"];

interface AvatarProps {
  name: string;
}

/** The first letter of a person's given name on a tint that stays theirs; the name is beside it. */
export function Avatar({ name }: AvatarProps) {
  const word = givenName(name).split(" ").at(-1) ?? "";
  const letters = [...name];
  const sum = letters.reduce((total, letter) => total + (letter.codePointAt(0) ?? 0), 0);
  return (
    <span className="avatar" data-tint={TINTS[sum % TINTS.length]} aria-hidden="true">
      {([...word][0] ?? "?").toLocaleUpperCase("vi")}
    </span>
  );
}
