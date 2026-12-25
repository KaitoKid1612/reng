const NAME_TINTS = ["indigo", "bell", "leaf", "plum"] as const;

/** A label tint picked from a name, so a person or a class keeps the same one on every page. */
export function tintOf(name: string) {
  const sum = [...name].reduce((total, letter) => total + (letter.codePointAt(0) ?? 0), 0);
  return NAME_TINTS[sum % NAME_TINTS.length];
}
